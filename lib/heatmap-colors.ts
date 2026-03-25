/**
 * Linear color scale for % change: clamp to [-5%, +5%], map to red → gray → green.
 */
const RED = { r: 112, g: 28, b: 36 };
const GRAY = { r: 55, g: 62, b: 74 };
const GREEN = { r: 28, g: 112, b: 72 };

function lerpChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function lerpRgb(
  from: typeof RED,
  to: typeof GRAY,
  t: number,
): { r: number; g: number; b: number } {
  return {
    r: lerpChannel(from.r, to.r, t),
    g: lerpChannel(from.g, to.g, t),
    b: lerpChannel(from.b, to.b, t),
  };
}

/** `pct` is decimal (e.g. 0.012 for +1.2%). */
export function heatmapTileBackground(pct: number): string {
  const clamped = Math.max(-0.05, Math.min(0.05, pct));
  const t = (clamped + 0.05) / 0.1;
  const rgb =
    t <= 0.5
      ? lerpRgb(RED, GRAY, t / 0.5)
      : lerpRgb(GRAY, GREEN, (t - 0.5) / 0.5);
  return `rgb(${rgb.r},${rgb.g},${rgb.b})`;
}

export function pctChangeTextClass(pct: number): string {
  if (pct > 0.0001) return "text-emerald-200";
  if (pct < -0.0001) return "text-red-200";
  return "text-[var(--terminal-muted)]";
}
