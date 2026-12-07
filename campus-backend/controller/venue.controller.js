import Venue from "../model/Venue.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import {
  getPlaceById,
  reverseGeocode,
  searchPlaces,
} from "../services/geocoding.services.js";
import { selectBestPlace } from "../services/placeAI.service.js";

export const listVenues = asyncHandler(async (req, res) => {
  const { search } = req.query;

  const filter = { isActive: true };
  if (search) {
    filter.name = { $regex: search, $options: "i" };
  }

  const venues = await Venue.find(filter)
    .select("_id name category description images location geoapifyPlaceId isVerified needsReview")
    .sort({ isVerified: -1, name: 1 })
    .limit(50);

  res.json({ success: true, count: venues.length, data: { venues } });
});

export const getVenue = asyncHandler(async (req, res) => {
  const venue = await Venue.findOne({ _id: req.params.id, isActive: true });
  if (!venue) throw new ApiError(404, "Venue not found.");

  res.json({ success: true, data: { venue } });
});

export const createVenue = asyncHandler(async (req, res) => {
  const { name, category, description, placeId, images } = req.body;
  const place = await getPlaceById(placeId);

  const escapedName = name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const existing = await Venue.findOne({ name: { $regex: `^${escapedName}$`, $options: "i" } });
  if (existing) throw new ApiError(409, `A venue named "${name}" already exists.`);

  const venue = await Venue.create({
    name: name.trim(),
    category,
    description,
    images,
    geoapifyPlaceId: place.placeId,
    location: {
      type: "Point",
      coordinates: [place.longitude, place.latitude],
    },
    createdBy: req.user.id,
    isVerified: req.user.role === "admin",
  });

  res.status(201).json({ success: true, message: "Venue created.", data: { venue } });
});

export const searchPlacesForVenue = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 3) {
    throw new ApiError(400, "Search query must be at least 3 characters.");
  }

  const results = await searchPlaces(q.trim());
  res.json({ success: true, count: results.length, data: { results } });
});

export const confirmPlaceForVenue = asyncHandler(async (req, res) => {
  const { q } = req.body;
  const results = await searchPlaces(q.trim());
  const selectedPlace = await selectBestPlace(q.trim(), results);
  res.json({ success: true, data: { selectedPlace, results } });
});

export const reverseGeocodeVenuePoint = asyncHandler(async (req, res) => {
  const place = await reverseGeocode(Number(req.query.lat), Number(req.query.lng));
  res.json({ success: true, data: { place } });
});

export const updateVenue = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue || !venue.isActive) throw new ApiError(404, "Venue not found.");

  const { name, category, description, placeId, images } = req.body;
  if (name !== undefined) venue.name = name;
  if (category !== undefined) venue.category = category;
  if (description !== undefined) venue.description = description;
  if (images !== undefined) venue.images = images;
  if (placeId !== undefined) {
    const place = await getPlaceById(placeId);
    venue.location.coordinates = [place.longitude, place.latitude];
    venue.geoapifyPlaceId = place.placeId;
  }

  await venue.save();
  res.json({ success: true, message: "Venue updated.", data: { venue } });
});

export const deleteVenue = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue || !venue.isActive) throw new ApiError(404, "Venue not found.");

  venue.isActive = false;
  await venue.save();
  res.json({ success: true, message: "Venue deleted." });
});