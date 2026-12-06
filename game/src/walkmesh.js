// Where Pell may stand in a scene: a walkable polygon, and how large she is drawn at each depth.
// A click outside the floor walks her to the nearest point on it.

export function insidePolygon(points, x, y) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function nearestOnSegment(ax, ay, bx, by, x, y) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len));
  return [ax + dx * t, ay + dy * t];
}

/** The point of the floor nearest (x, y): itself when it is on the floor. */
export function clampToFloor(points, x, y) {
  if (insidePolygon(points, x, y)) return [x, y];
  let best = points[0];
  let bestD = Infinity;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const p = nearestOnSegment(points[j][0], points[j][1], points[i][0], points[i][1], x, y);
    const d = (p[0] - x) ** 2 + (p[1] - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  // Step a hair inside so the next test counts it as floor.
  const cx = points.reduce((s, p) => s + p[0], 0) / points.length;
  const cy = points.reduce((s, p) => s + p[1], 0) / points.length;
  return [best[0] + Math.sign(cx - best[0]) * 0.5, best[1] + Math.sign(cy - best[1]) * 0.5];
}

/** How large a figure standing at depth `y` is drawn, from the scene's far and near rows. */
export function depthScale(scene, y) {
  const { farY, nearY, far, near } = scene.depth;
  const t = Math.max(0, Math.min(1, (y - farY) / (nearY - farY)));
  return far + (near - far) * t;
}
