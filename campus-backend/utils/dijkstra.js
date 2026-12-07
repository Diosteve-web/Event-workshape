export function findShortestPath(edges, startId, endId) {
  const graph = new Map();
  const addEdge = (from, to, distance) => {
    if (!graph.has(from)) graph.set(from, []);
    graph.get(from).push({ id: to, distance });
  };

  for (const edge of edges) {
    const from = String(edge.fromVenue?._id ?? edge.fromVenue);
    const to = String(edge.toVenue?._id ?? edge.toVenue);
    addEdge(from, to, edge.distanceMeters);
    if (edge.bidirectional) addEdge(to, from, edge.distanceMeters);
  }

  const start = String(startId);
  const end = String(endId);
  const distances = new Map([[start, 0]]);
  const previous = new Map();
  const unvisited = new Set([start]);

  while (unvisited.size > 0) {
    let current = null;
    for (const candidate of unvisited) {
      if (current === null || distances.get(candidate) < distances.get(current)) current = candidate;
    }
    if (current === null || current === end) break;
    unvisited.delete(current);

    for (const neighbor of graph.get(current) || []) {
      const alternative = distances.get(current) + neighbor.distance;
      if (alternative < (distances.get(neighbor.id) ?? Infinity)) {
        distances.set(neighbor.id, alternative);
        previous.set(neighbor.id, current);
        unvisited.add(neighbor.id);
      }
    }
  }

  if (!distances.has(end)) return null;
  const nodeIds = [];
  for (let current = end; current !== undefined; current = previous.get(current)) {
    nodeIds.unshift(current);
    if (current === start) break;
  }
  if (nodeIds[0] !== start) return null;
  return { nodeIds, distanceMeters: distances.get(end) };
}
