import test from "node:test";
import assert from "node:assert/strict";
import { findShortestPath } from "../utils/dijkstra.js";
import { isInsideCampus } from "../config/campus.config.js";

test("Dijkstra selects the lowest-distance route across weighted paths", () => {
  const result = findShortestPath(
    [
      { fromVenue: "a", toVenue: "b", distanceMeters: 80, bidirectional: true },
      { fromVenue: "b", toVenue: "c", distanceMeters: 90, bidirectional: true },
      { fromVenue: "a", toVenue: "c", distanceMeters: 250, bidirectional: true },
    ],
    "a",
    "c"
  );

  assert.deepEqual(result, { nodeIds: ["a", "b", "c"], distanceMeters: 170 });
});

test("Dijkstra respects one-way edges and reports unreachable destinations", () => {
  const result = findShortestPath(
    [{ fromVenue: "a", toVenue: "b", distanceMeters: 10, bidirectional: false }],
    "b",
    "a"
  );
  assert.equal(result, null);
});

test("campus bounds include their edges and reject points outside OAU", () => {
  assert.equal(isInsideCampus(4.49, 7.47), true);
  assert.equal(isInsideCampus(4.48, 7.51), false);
  assert.equal(isInsideCampus(4.53, 7.56), false);
});
