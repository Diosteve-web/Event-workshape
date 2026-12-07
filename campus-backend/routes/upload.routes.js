import { Router } from "express";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middlware.js";
import {
  createImageUploadSignatureSchema,
  deleteVenueImageSchema,
} from "../vaildators/upload.validator.js";
import { deleteVenueImage, signVenueImageUpload } from "../controller/upload.controller.js";

const router = Router();

router.post(
  "/signature",
  protect,
  restrictTo("admin", "organizer"),
  validate(createImageUploadSignatureSchema),
  signVenueImageUpload
);
router.post(
  "/delete-image",
  protect,
  restrictTo("admin"),
  validate(deleteVenueImageSchema),
  deleteVenueImage
);

export default router;
