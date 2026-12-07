import test from "node:test";
import assert from "node:assert/strict";
import { createVenueSchema, updateVenueSchema } from "../vaildators/venue.validator.js";

test("venue creation accepts selected campus coordinates from the form payload", () => {
  const result = createVenueSchema.safeParse({
    name: "Oduduwa Hall",
    category: "event_center",
    lat: 7.51,
    lng: 4.53,
  });

  assert.equal(result.success, true);
  assert.equal(result.data.images.length, 0);
});

test("venue creation rejects coordinates outside the OAU campus bounds", () => {
  const result = createVenueSchema.safeParse({
    name: "Outside campus",
    category: "other",
    lat: 7.6,
    lng: 4.53,
  });

  assert.equal(result.success, false);
});

test("partial venue edits do not default to removing existing images", () => {
  assert.deepEqual(updateVenueSchema.parse({ description: "Updated venue details" }), {
    description: "Updated venue details",
  });
});
