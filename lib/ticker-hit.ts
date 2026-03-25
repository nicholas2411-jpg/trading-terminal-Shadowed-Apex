import type { AssetType } from "@/lib/mock-assets";

/** Minimal ticker row for command palette, compare picker, and watchlist adds. */
export type TickerHit = {
  id: string;
  symbol: string;
  name: string;
  type: AssetType;
};

export function tickerHitFromParts(
  symbol: string,
  name: string,
  type: AssetType,
): TickerHit {
  const s = symbol.trim().toUpperCase();
  return {
    id: `t-${s}`,
    symbol: s,
    name: name.trim() || s,
    type,
  };
}
