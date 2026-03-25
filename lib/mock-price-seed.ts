import { getAssetOrFallback } from "@/lib/mock-assets";
import { MOCK_OHLC_BY_TIMEFRAME } from "@/lib/mock-ohlc";

/** Last candle close for mock live-price seeding (per asset default timeframe). */
export function getMockSeedCloseForSymbol(symbol: string): number {
  const asset = getAssetOrFallback(symbol);
  const ohlc = MOCK_OHLC_BY_TIMEFRAME[asset.defaultTimeframe];
  return ohlc[ohlc.length - 1]?.close ?? 0;
}
