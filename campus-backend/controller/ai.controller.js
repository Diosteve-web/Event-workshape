import Event from "../model/Event.model.js";
import User from "../model/User.model.js";
import Venue from "../model/Venue.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import {
  parseSearchQuery,
  generateEventDescription,
  generateEventDraft,
  answerCampusQuestion,
} from "../services/ai.service.js";
import { getRouterStatus } from "../services/llmRouter.service.js";

export const aiSearch = asyncHandler(async (req, res) => {
  const query = req.method === "GET" ? req.query.q : req.body.query;
  if (typeof query !== "string" || query.trim().length < 3 || query.length > 300) {
    throw new ApiError(400, "Search query must be between 3 and 300 characters.");
  }
  const filters = await parseSearchQuery(query);

  const mongoFilter = { isPublished: true, isCancelled: false };
  if (filters.category) mongoFilter.category = filters.category;
  if (filters.keywords) {
    const escaped = filters.keywords.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    mongoFilter.$or = [
      { title: { $regex: escaped, $options: "i" } },
      { description: { $regex: escaped, $options: "i" } },
    ];
  }
  const startTime = {};
  const lowerBounds = [];
  if (filters.isUpcoming) lowerBounds.push(new Date());
  if (filters.dateFrom) lowerBounds.push(new Date(filters.dateFrom));
  if (lowerBounds.length) startTime.$gte = new Date(Math.max(...lowerBounds.map(Number)));
  if (filters.dateTo) startTime.$lte = new Date(filters.dateTo);
  if (Object.keys(startTime).length) mongoFilter.startTime = startTime;

  const events = await Event.find(mongoFilter)
    .populate("venue", "name category location")
    .populate("organizer", "fullname")
    .sort({ startTime: 1 })
    .limit(20);

  res.json({ success: true, count: events.length, data: { events, parsedFilters: filters } });
});

export const aiDescribe = asyncHandler(async (req, res) => {
  const { title, notes, category, venueName } = req.body;
  const description = await generateEventDescription({ title, notes, category, venueName: venueName || "TBD" });
  res.json({ success: true, data: { description } });
});

export const aiRag = asyncHandler(async (req, res) => {
  const { query } = req.body;
  const now = new Date();
  const isAdmin = req.user.role === "admin";
  const eventScope = isAdmin ? {} : { organizer: req.user._id };
  const tokens = [...new Set(query.toLowerCase().match(/[a-z0-9]{3,}/g) || [])].slice(0, 6);
  const searchTerms = tokens.map((token) => {
    const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const expression = { $regex: escaped, $options: "i" };
    return [
      { title: expression },
      { description: expression },
      { category: expression },
      { tags: expression },
    ];
  }).flat();

  const [totalEvents, statusRows, upcomingEvents, pendingEvents, matchedEvents, matchingVenues] =
    await Promise.all([
      Event.countDocuments(eventScope),
      Event.aggregate([
        { $match: eventScope },
        {
          $project: {
            status: {
              $cond: [
                "$isCancelled",
                "cancelled",
                { $ifNull: ["$approvalStatus", { $cond: ["$isPublished", "approved", "draft"] }] },
              ],
            },
          },
        },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Event.find({ ...eventScope, isPublished: true, isCancelled: false, startTime: { $gte: now } })
        .select("title category startTime endTime approvalStatus")
        .populate("venue", "name")
        .sort({ startTime: 1 })
        .limit(5),
      Event.find({ ...eventScope, approvalStatus: "pending", isCancelled: { $ne: true } })
        .select("title category startTime approvalStatus")
        .populate("venue", "name")
        .sort({ createdAt: -1 })
        .limit(5),
      tokens.length
        ? Event.find({ ...eventScope, isCancelled: { $ne: true }, $or: searchTerms })
          .select("title description category startTime isPublished approvalStatus")
          .populate("venue", "name")
          .sort({ startTime: 1 })
          .limit(5)
        : Promise.resolve([]),
      Venue.find(
        tokens.length
          ? {
            isActive: true,
            $or: tokens.map((token) => ({
              name: { $regex: token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" },
            })),
          }
          : { isActive: true }
      )
        .select("name category description")
        .sort({ name: 1 })
        .limit(5),
    ]);

  const eventCounts = Object.fromEntries(statusRows.map(({ _id, count }) => [_id, count]));
  const context = {
    scope: isAdmin ? "all dashboard records" : "the signed-in organizer's own events",
    generatedAt: now.toISOString(),
    events: {
      total: totalEvents,
      pending: eventCounts.pending || 0,
      approved: eventCounts.approved || 0,
      drafts: eventCounts.draft || 0,
      rejected: eventCounts.rejected || 0,
      cancelled: eventCounts.cancelled || 0,
      pendingExamples: pendingEvents,
      upcoming: upcomingEvents,
      matchingQuestion: matchedEvents,
    },
    matchingVenues,
  };

  if (isAdmin) {
    const [totalUsers, totalOrganizers, organizers] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "organizer" }),
      User.find({ role: "organizer" })
        .select("fullname organizerProfile.organizationName isOrganizerVerified createdAt")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);
    context.users = { total: totalUsers, organizers: totalOrganizers };
    context.recentOrganizers = organizers;
  }

  const answer = await answerCampusQuestion({ query, context });
  res.json({ success: true, data: { answer, scope: context.scope } });
});

export const aiDraftEvent = asyncHandler(async (req, res) => {
  const { prompt } = req.body;
  const draft = await generateEventDraft(prompt);
  res.json({ success: true, data: { draft } });
});

export const aiDigest = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === "admin";
  const scope = isAdmin ? {} : { organizer: req.user._id };
  const now = new Date();
  const [totalEvents, pendingEvents, upcomingEvents, pendingVenueCount, recentEvents, userCounts] =
    await Promise.all([
      Event.countDocuments(scope),
      Event.countDocuments({ ...scope, approvalStatus: "pending", isCancelled: { $ne: true } }),
      Event.countDocuments({
        ...scope,
        isPublished: true,
        isCancelled: false,
        startTime: { $gte: now },
      }),
      isAdmin ? Venue.countDocuments({ isActive: true, needsReview: true }) : Promise.resolve(0),
      Event.find({
        ...scope,
        ...(isAdmin ? { approvalStatus: "pending" } : { isPublished: true, startTime: { $gte: now } }),
        isCancelled: { $ne: true },
      })
        .select("title category startTime approvalStatus")
        .populate("venue", "name")
        .sort({ startTime: 1 })
        .limit(5),
      isAdmin
        ? Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "organizer" }),
          ])
        : Promise.resolve(null),
    ]);

  const context = {
    generatedAt: now.toISOString(),
    scope: isAdmin ? "all dashboard records" : "the signed-in organizer's own events",
    events: { total: totalEvents, pending: pendingEvents, upcoming: upcomingEvents, examples: recentEvents },
    pendingVenues: pendingVenueCount,
    ...(userCounts ? { users: { total: userCounts[0], organizers: userCounts[1] } } : {}),
  };
  const digest = await answerCampusQuestion({
    query: "Write a brief dashboard digest: summarize these exact counts and mention the most important items requiring attention. Do not invent details.",
    context,
  });
  res.json({ success: true, data: { digest, scope: context.scope, generatedAt: context.generatedAt } });
});

export const aiHealth = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: getRouterStatus() });
});