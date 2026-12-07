import axios from "axios";
import { CAMPUS_BOUNDS, isInsideCampus } from "../config/campus.config.js";
import { ApiError } from "../utils/ApiError.js";

const GEOAPIFY_BASE_URL = "https://api.geoapify.com/v1";

function getApiKey() {
  const apiKey = process.env.GEOAPIFY_API_KEY;
  if (!apiKey) throw new ApiError(503, "Campus place search is not configured.");
  return apiKey;
}

function normalizeFeature(feature) {
  const properties = feature?.properties || {};
  const longitude = Number(properties.lon);
  const latitude = Number(properties.lat);
  if (
    !properties.place_id ||
    !isInsideCampus(longitude, latitude) ||
    !properties.formatted
  ) {
    return null;
  }
  return {
    id: properties.place_id,
    placeId: properties.place_id,
    name: properties.name || properties.address_line1 || properties.formatted,
    address: properties.formatted,
    displayName: properties.formatted,
    lat: latitude,
    lng: longitude,
    latitude,
    longitude,
    category: properties.categories?.[0] || null,
  };
}

export async function searchPlaces(query) {
  let response;
  try {
    response = await axios.get(`${GEOAPIFY_BASE_URL}/geocode/search`, {
      params: {
        text: `${query}, Ile-Ife, Nigeria`,
        filter: `rect:${CAMPUS_BOUNDS.minLongitude},${CAMPUS_BOUNDS.minLatitude},${CAMPUS_BOUNDS.maxLongitude},${CAMPUS_BOUNDS.maxLatitude}`,
        bias: `proximity:${(CAMPUS_BOUNDS.minLongitude + CAMPUS_BOUNDS.maxLongitude) / 2},${(CAMPUS_BOUNDS.minLatitude + CAMPUS_BOUNDS.maxLatitude) / 2}`,
        limit: 8,
        format: "geojson",
        apiKey: getApiKey(),
      },
      timeout: 8000,
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(502, "Campus place search is temporarily unavailable.");
  }

  return (response.data?.features || [])
    .map(normalizeFeature)
    .filter(Boolean);
}

export async function getPlaceById(placeId) {
  let response;
  try {
    response = await axios.get(`${GEOAPIFY_BASE_URL}/geocode/search`, {
      params: {
        id: placeId,
        format: "geojson",
        apiKey: getApiKey(),
      },
      timeout: 8000,
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(502, "Could not verify the selected campus place.");
  }
  const place = (response.data?.features || []).map(normalizeFeature).find(Boolean);
  if (!place) throw new ApiError(400, "Selected place is outside the OAU campus area.");
  return place;
}

export async function reverseGeocode(latitude, longitude) {
  if (!isInsideCampus(longitude, latitude)) {
    throw new ApiError(400, "Selected map point must be within the OAU campus area.");
  }

  let response;
  try {
    response = await axios.get(`${GEOAPIFY_BASE_URL}/geocode/reverse`, {
      params: {
        lat: latitude,
        lon: longitude,
        format: "geojson",
        apiKey: getApiKey(),
      },
      timeout: 8000,
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(502, "Could not find a campus place at that map point.");
  }
  const place = (response.data?.features || []).map(normalizeFeature).find(Boolean);
  if (!place) throw new ApiError(404, "No campus place was found at that map point.");
  return place;
}
