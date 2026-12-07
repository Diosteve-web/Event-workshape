import { Router } from "express";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middlware.js";
import { deleteVenueImageSchema } from "../vaildators/upload.validator.js";
import { deleteVenueImage, signVenueImageUpload } from "../controller/upload.controller.js";

const router = Router();

router.use(protect, restrictTo("admin"));
router.post("/signature", signVenueImageUpload);
router.post("/delete-image", validate(deleteVenueImageSchema), deleteVenueImage);

export default router;
