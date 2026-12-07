import { asyncHandler } from "../utils/asyncHandler.js";
import { createImageUploadSignature, destroyVenueImage } from "../config/cloudinary.js";

export const signVenueImageUpload = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: createImageUploadSignature() });
});

export const deleteVenueImage = asyncHandler(async (req, res) => {
  await destroyVenueImage(req.body.publicId);
  res.json({ success: true, message: "Venue image deleted." });
});
