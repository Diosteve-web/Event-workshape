import { createHash, randomUUID } from "node:crypto";
import axios from "axios";
import { ApiError } from "../utils/ApiError.js";

const CLOUDINARY_FOLDERS = Object.freeze({
  venue: "campusoau/venues",
  event: "campusoau/events",
});

function getCloudinaryConfig() {
  const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: apiSecret } =
    process.env;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new ApiError(503, "Image uploads are not configured.");
  }
  return { cloudName, apiKey, apiSecret };
}

function signParameters(parameters, apiSecret) {
  const serialized = Object.entries(parameters)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return createHash("sha1").update(`${serialized}${apiSecret}`).digest("hex");
}

export function createImageUploadSignature(kind = "venue") {
  const folder = CLOUDINARY_FOLDERS[kind];
  if (!folder) throw new ApiError(400, "Invalid image upload type.");
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `${kind}-${randomUUID()}`;
  const parameters = { folder, public_id: publicId, timestamp };
  return {
    cloudName,
    apiKey,
    timestamp,
    folder,
    publicId,
    signature: signParameters(parameters, apiSecret),
  };
}

export async function destroyVenueImage(publicId) {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  if (typeof publicId !== "string" || !publicId.startsWith("venue-")) {
    throw new ApiError(400, "Invalid venue image ID.");
  }
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signParameters({ public_id: publicId, timestamp }, apiSecret);
  let response;
  try {
    response = await axios.post(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`,
      new URLSearchParams({ public_id: publicId, timestamp: String(timestamp), api_key: apiKey, signature }),
      { timeout: 8000 }
    );
  } catch {
    throw new ApiError(502, "Could not delete the venue image from Cloudinary.");
  }
  if (response.data?.result !== "ok" && response.data?.result !== "not found") {
    throw new ApiError(502, "Cloudinary did not confirm image deletion.");
  }
}
