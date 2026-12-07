import { Router } from "express";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middlware.js";
import {
  aiSearchSchema,
  aiSearchQuerySchema,
  aiDescribeSchema,
  aiRagSchema,
  aiDraftSchema,
} from "../vaildators/ai.valiadtor.js";
import {
  aiSearch,
  aiDescribe,
  aiRag,
  aiDraftEvent,
  aiDigest,
  aiHealth,
} from "../controller/ai.controller.js";

const router = Router();

// Any logged-in user can search with natural language
router.post(
  "/search",
  protect,
  validate(aiSearchSchema),
  aiSearch
);

router.get(
  "/search",
  protect,
  validate(aiSearchQuerySchema, "query"),
  aiSearch
);

// Only organizers/admins can use the description helper
router.post(
  "/describe",
  protect,
  restrictTo("organizer", "admin"),
  validate(aiDescribeSchema),
  aiDescribe
);

router.post(
  "/rag",
  protect,
  restrictTo("organizer", "admin"),
  validate(aiRagSchema),
  aiRag
);

router.post(
  "/draft-event",
  protect,
  restrictTo("organizer", "admin"),
  validate(aiDraftSchema),
  aiDraftEvent
);

router.get("/digest", protect, restrictTo("organizer", "admin"), aiDigest);
router.get("/health", protect, restrictTo("admin"), aiHealth);

export default router;