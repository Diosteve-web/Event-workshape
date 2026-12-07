import { asyncHandler } from "../utils/asyncHandler.js";
import { createImageUploadSignature, destroyVenueImage } from "../config/cloudinary.js";
import { ApiError } from "../utils/ApiError.js";

export const signVenueImageUpload = asyncHandler(async (req, res) => {
  const { kind } = req.body;
  if (kind === "venue" && req.user.role !== "admin") {
    throw new ApiError(403, "Only admins can upload venue images.");
  }
  res.json({ success: true, data: createImageUploadSignature(kind) });
});

export const deleteVenueImage = asyncHandler(async (req, res) => {
  await destroyVenueImage(req.body.publicId);
  res.json({ success: true, message: "Venue image deleted." });
});
