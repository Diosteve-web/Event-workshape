import Event from "../model/Event.model.js";
import Venue from "../model/Venue.model.js";
import Path from "../model/Path.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { getDirections } from "../services/navigation.service.js";
import { findShortestPath } from "../utils/dijkstra.js";

export const getRouteToEvent = asyncHandler(async (req, res) => {
  const { from, eventId } = req.body;
  const event = await Event.findById(eventId).populate("venue");
  if (!event || !event.venue) throw new ApiError(404, "Event or venue not found.");

  const [lng, lat] = event.venue.location.coordinates;
  const route = await getDirections(from, { lat, lng });

  res.json({
    success: true,
    data: { destination: { name: event.venue.name, lat, lng }, route },
  });
});

export const getRouteToVenue = asyncHandler(async (req, res) => {
  const { from, venueId } = req.body;
  const venue = await Venue.findById(venueId);
  if (!venue) throw new ApiError(404, "Venue not found.");

  const [lng, lat] = venue.location.coordinates;
  const route = await getDirections(from, { lat, lng });

  res.json({
    success: true,
    data: { destination: { name: venue.name, lat, lng }, route },
  });
});

export const getMapOverview = asyncHandler(async (req, res) => {
  const { lat, lng, zoom } = req.query;
  if (lat === undefined || lng === undefined) {
    throw new ApiError(400, "lat and lng query params are required.");
  }

  const latNum = Number.parseFloat(lat);
  const lngNum = Number.parseFloat(lng);
  const zoomNum = Number.parseInt(zoom ?? "16", 10);

  if (
    !Number.isFinite(latNum) ||
    !Number.isFinite(lngNum) ||
    !Number.isFinite(zoomNum) ||
    latNum < -90 ||
    latNum > 90 ||
    lngNum < -180 ||
    lngNum > 180 ||
    zoomNum < 0 ||
    zoomNum > 22
  ) {
    throw new ApiError(400, "Invalid map coordinates or zoom.");
  }

  res.json({
    success: true,
    data: {
      center: { lat: latNum, lng: lngNum },
      zoom: zoomNum,
      mapStyleUrl: process.env.MAP_STYLE_URL || "https://tiles.waymorphic.com/style.json",
      attribution: "© OpenStreetMap contributors",
    },
  });
});

export const getGraphRoute = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const venues = await Venue.find({
    _id: { $in: [from, to] },
    isActive: true,
  }).select("_id name location");
  const start = venues.find((venue) => String(venue._id) === from);
  const destination = venues.find((venue) => String(venue._id) === to);
  if (!start || !destination) throw new ApiError(404, "Starting or destination venue not found.");

  const paths = await Path.find({}).select("fromVenue toVenue distanceMeters bidirectional").lean();
  const shortest = findShortestPath(paths, start._id, destination._id);
  if (!shortest) throw new ApiError(404, "No walking path connects these venues yet.");

  const routeVenues = await Venue.find({
    _id: { $in: shortest.nodeIds },
    isActive: true,
  }).select("_id name location");
  const venueById = new Map(routeVenues.map((venue) => [String(venue._id), venue]));
  const route = shortest.nodeIds.map((id) => {
    const venue = venueById.get(id);
    if (!venue) throw new ApiError(404, "A venue on this walking path is no longer available.");
    const [lng, lat] = venue.location.coordinates;
    return { id: String(venue._id), name: venue.name, latitude: lat, longitude: lng };
  });

  res.json({
    success: true,
    data: {
      route,
      distanceMeters: shortest.distanceMeters,
      totalDistance: shortest.distanceMeters < 1000
        ? `${Math.round(shortest.distanceMeters)} m`
        : `${(shortest.distanceMeters / 1000).toFixed(1)} km`,
    },
  });
});

export const createCampusPath = asyncHandler(async (req, res) => {
  const { fromVenue, toVenue, distanceMeters, bidirectional } = req.body;
  const existingVenues = await Venue.find({
    _id: { $in: [fromVenue, toVenue] },
    isActive: true,
  }).select("_id");
  if (existingVenues.length !== 2) throw new ApiError(404, "Both active venues must exist.");

  const existingPath = await Path.findOne({
    $or: [
      { fromVenue, toVenue },
      {
        fromVenue: toVenue,
        toVenue: fromVenue,
        ...(bidirectional ? {} : { bidirectional: true }),
      },
    ],
  });
  if (existingPath) throw new ApiError(409, "A path already connects these venues.");

  const path = await Path.create({
    fromVenue,
    toVenue,
    distanceMeters,
    bidirectional,
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, message: "Campus path created.", data: { path } });
});