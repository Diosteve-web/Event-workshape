import { z } from "zod";

const imageSchema = z.object({
  url: z.string().url().max(2048).refine((value) => {
    try {
      return new URL(value).hostname === "res.cloudinary.com";
    } catch {
      return false;
    }
  }, "Venue images must be hosted on Cloudinary."),
  publicId: z.string().trim().min(1).max(255).startsWith("campusoau/venues/"),
});
const imagesSchema = z.array(imageSchema).max(8);

const venueFields = {
  name: z
    .string({ required_error: "Venue name is required." })
    .trim()
    .min(2, "Venue name must be at least 2 characters.")
    .max(150, "Venue name is too long."),
  category: z
    .enum([
      "lecture_hall",
      "event_center",
      "faculty",
      "library",
      "hostel",
      "cafeteria",
      "sports",
      "other",
    ])
    .default("other"),
  description: z.string().trim().max(500, "Description is too long.").optional(),
  placeId: z.string().trim().min(1).max(255).optional(),
  lat: z.number().min(7.47).max(7.55),
  lng: z.number().min(4.49).max(4.57),
  images: imagesSchema.optional().default([]),
};

export const createVenueSchema = z.object(venueFields);

export const searchPlacesQuerySchema = z.object({
  q: z
    .string({ required_error: "Search query is required." })
    .trim()
    .min(3, "Search query must be at least 3 characters.")
    .max(150, "Search query is too long."),
});

export const confirmPlaceSchema = z.object({
  q: z.string().trim().min(3).max(150),
});

export const reverseGeocodeQuerySchema = z.object({
  lat: z.coerce.number().min(7.47).max(7.55),
  lng: z.coerce.number().min(4.49).max(4.57),
});

export const updateVenueSchema = z
  .object({
    name: venueFields.name.optional(),
    category: venueFields.category.optional(),
    description: venueFields.description,
    placeId: venueFields.placeId.optional(),
    lat: venueFields.lat.optional(),
    lng: venueFields.lng.optional(),
    images: imagesSchema.optional(),
  })
  .refine((data) => (data.lat === undefined) === (data.lng === undefined), {
    message: "Latitude and longitude must be provided together.",
    path: ["lat"],
  })
  .refine((data) => Object.keys(data).length > 0, "At least one field is required.");
