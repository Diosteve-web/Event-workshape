import { z } from "zod";

const coordinateSchema = z.object({
  lat: z.number().min(-90, "Invalid latitude.").max(90, "Invalid latitude."),
  lng: z.number().min(-180, "Invalid longitude.").max(180, "Invalid longitude."),
});

export const getRouteSchema = z.object({
  from: coordinateSchema,
  eventId: z
    .string({ required_error: "Event ID is required." })
    .regex(/^[0-9a-f]{24}$/i, "Invalid event ID."),
});

export const getRouteToVenueSchema = z.object({
  from: coordinateSchema,
  venueId: z
    .string({ required_error: "Venue ID is required." })
    .regex(/^[0-9a-f]{24}$/i, "Invalid venue ID."),
});

export const getGraphRouteQuerySchema = z.object({
  from: z.string().regex(/^[0-9a-f]{24}$/i, "Invalid starting venue ID."),
  to: z.string().regex(/^[0-9a-f]{24}$/i, "Invalid destination venue ID."),
});

export const createPathSchema = z
  .object({
    fromVenue: z.string().regex(/^[0-9a-f]{24}$/i, "Invalid starting venue ID."),
    toVenue: z.string().regex(/^[0-9a-f]{24}$/i, "Invalid destination venue ID."),
    distanceMeters: z.number().positive().max(10000),
    bidirectional: z.boolean().default(true),
  })
  .refine((path) => path.fromVenue !== path.toVenue, "A path must connect two different venues.");