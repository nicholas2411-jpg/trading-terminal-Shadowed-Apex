import type { Timeframe } from "@/lib/mock-ohlc";
import { getCompareOhlc } from "@/lib/mock-ohlc";

const cache = new Map<string, ReturnType<typeof getCompareOhlc>>();

export function getCachedCompareOhlc(
  symbol: string,
  timeframe: Timeframe,
): ReturnType<typeof getCompareOhlc> {
  const key = `${symbol.trim().toUpperCase()}:${timeframe}`;
  let v = cache.get(key);
  if (!v) {
    v = getCompareOhlc(symbol, timeframe);
    cache.set(key, v);
  }
  return v;
}
