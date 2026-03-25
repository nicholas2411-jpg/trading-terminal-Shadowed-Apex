import type { ChartDrawing } from "@/lib/stores/drawings-store";

export type PixelPoint = { x: number; y: number };

/** Squared distance from point (px,py) to segment (x1,y1)-(x2,y2). */
export function distSqPointSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-10) {
    const ex = px - x1;
    const ey = py - y1;
    return ex * ex + ey * ey;
  }
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const qx = x1 + t * dx;
  const qy = y1 + t * dy;
  const ex = px - qx;
  const ey = py - qy;
  return ex * ex + ey * ey;
}

export function zoneBoundsFromCorners(
  a: { time: number; price: number },
  b: { time: number; price: number },
): { tMin: number; tMax: number; pMin: number; pMax: number } {
  return {
    tMin: Math.min(a.time, b.time),
    tMax: Math.max(a.time, b.time),
    pMin: Math.min(a.price, b.price),
    pMax: Math.max(a.price, b.price),
  };
}

/** Min squared distance in pixel space from (px,py) to drawing geometry. */
export function hitTestDrawingPx(
  drawing: ChartDrawing,
  px: number,
  py: number,
  project: (t: number, p: number) => PixelPoint | null,
  thresholdPx: number,
): { hit: boolean; body: boolean } {
  const th2 = thresholdPx * thresholdPx;

  if (drawing.type === "trendline" && drawing.points.length >= 2) {
    const [a, b] = drawing.points;
    const pa = project(a.time, a.price);
    const pb = project(b.time, b.price);
    if (!pa || !pb) return { hit: false, body: false };
    const d = distSqPointSegment(px, py, pa.x, pa.y, pb.x, pb.y);
    return { hit: d <= th2, body: d <= th2 };
  }

  if (drawing.type === "hline" && drawing.points.length >= 2) {
    const [a, b] = drawing.points;
    const pa = project(a.time, a.price);
    const pb = project(b.time, b.price);
    if (!pa || !pb) return { hit: false, body: false };
    const d = distSqPointSegment(px, py, pa.x, pa.y, pb.x, pb.y);
    return { hit: d <= th2, body: d <= th2 };
  }

  if (drawing.type === "zone" && drawing.points.length >= 2) {
    const z = zoneBoundsFromCorners(drawing.points[0], drawing.points[1]);
    const corners: PixelPoint[] = [
      project(z.tMin, z.pMin),
      project(z.tMax, z.pMin),
      project(z.tMax, z.pMax),
      project(z.tMin, z.pMax),
    ].filter((c): c is PixelPoint => c != null);
    if (corners.length < 4) return { hit: false, body: false };

    const edgeTh = th2;
    for (let i = 0; i < 4; i++) {
      const c0 = corners[i]!;
      const c1 = corners[(i + 1) % 4]!;
      if (distSqPointSegment(px, py, c0.x, c0.y, c1.x, c1.y) <= edgeTh) {
        return { hit: true, body: true };
      }
    }

    const xs = corners.map((c) => c.x);
    const ys = corners.map((c) => c.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const inside =
      px >= minX && px <= maxX && py >= minY && py <= maxY;
    return { hit: inside, body: inside };
  }

  return { hit: false, body: false };
}

/** Nearest handle index for selected drawing, or null (threshold in px). */
export function hitTestHandleIndex(
  drawing: ChartDrawing,
  px: number,
  py: number,
  project: (t: number, p: number) => PixelPoint | null,
  thresholdPx: number,
): number | null {
  const th2 = thresholdPx * thresholdPx;
  const candidates: PixelPoint[] = [];

  if (drawing.type === "trendline" || drawing.type === "hline") {
    for (const pt of drawing.points.slice(0, 2)) {
      const c = project(pt.time, pt.price);
      if (c) candidates.push(c);
    }
  } else if (drawing.type === "zone" && drawing.points.length >= 2) {
    for (const pt of drawing.points.slice(0, 2)) {
      const c = project(pt.time, pt.price);
      if (c) candidates.push(c);
    }
  }

  let best: number | null = null;
  let bestD = Infinity;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i]!;
    const d = (px - c.x) ** 2 + (py - c.y) ** 2;
    if (d < bestD && d <= th2) {
      bestD = d;
      best = i;
    }
  }
  return best;
}
