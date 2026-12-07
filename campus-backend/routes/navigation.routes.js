import { Router } from "express";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middlware.js";
import {
  createPathSchema,
  getGraphRouteQuerySchema,
  getRouteSchema,
  getRouteToVenueSchema,
} from "../vaildators/navigation.vaildator.js";
import {
  createCampusPath,
  getGraphRoute,
  getMapOverview,
  getRouteToEvent,
  getRouteToVenue,
} from "../controller/navigation.controller.js";

const router = Router();
router.use(protect);

router.get("/map-overview", getMapOverview);
router.get("/route", validate(getGraphRouteQuerySchema, "query"), getGraphRoute);
router.post("/paths", restrictTo("admin"), validate(createPathSchema), createCampusPath);
router.post("/route", validate(getRouteSchema), getRouteToEvent);
router.post("/route-to-venue", validate(getRouteToVenueSchema), getRouteToVenue);

export default router;