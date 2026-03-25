import type { LinePoint } from "@/lib/indicators";
import type { MockCandle } from "@/lib/mock-ohlc";

/**
 * Maps comparison closes to the primary chart scale: (compare[i]/compare[0]) * primary[0].close,
 * using primary bar times so the line aligns with candlesticks.
 */
export function buildCompareOverlayLine(
  primary: MockCandle[],
  compare: MockCandle[],
): LinePoint[] {
  if (!primary.length || !compare.length) return [];
  const p0 = primary[0]!.close;
  const c0 = compare[0]!.close;
  if (c0 === 0) return [];
  const n = Math.min(primary.length, compare.length);
  const out: LinePoint[] = [];
  for (let i = 0; i < n; i++) {
    const normalized = compare[i]!.close / c0;
    out.push({
      time: primary[i]!.time,
      value: normalized * p0,
    });
  }
  return out;
}

/**
 * % change from the compare series’ first bar, aligned to primary bar times (overlay % scale).
 */
export function buildComparePercentLine(
  primary: MockCandle[],
  compare: MockCandle[],
): LinePoint[] {
  if (!primary.length || !compare.length) return [];
  const c0 = compare[0]!.close;
  if (c0 === 0) return [];
  const n = Math.min(primary.length, compare.length);
  const out: LinePoint[] = [];
  for (let i = 0; i < n; i++) {
    const pct = (compare[i]!.close / c0 - 1) * 100;
    out.push({
      time: primary[i]!.time,
      value: pct,
    });
  }
  return out;
}
