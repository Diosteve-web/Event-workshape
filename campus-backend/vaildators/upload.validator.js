import { z } from "zod";

export const deleteVenueImageSchema = z.object({
  publicId: z.string().trim().min(1).max(255),
});

export const createImageUploadSignatureSchema = z.object({
  kind: z.enum(["venue", "event"]).default("venue"),
});
