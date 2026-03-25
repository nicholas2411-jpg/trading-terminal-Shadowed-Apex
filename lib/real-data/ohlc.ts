import { cachedFetchJson, TTL } from "@/lib/real-data/cache";
import type { MockCandle } from "@/lib/mock-ohlc";
import type { Timeframe } from "@/lib/mock-ohlc";

export function timeframeToChartParams(tf: Timeframe): {
  interval: string;
  range: string;
} {
  switch (tf) {
    case "1D":
      return { interval: "5m", range: "1d" };
    case "1W":
      return { interval: "30m", range: "5d" };
    case "1M":
      return { interval: "1d", range: "1mo" };
    case "3M":
      return { interval: "1d", range: "3mo" };
    case "1Y":
      return { interval: "1d", range: "1y" };
    default:
      return { interval: "1d", range: "1mo" };
  }
}

type ChartApiOk = { ok: true; symbol: string; candles: MockCandle[] };
type ChartApiErr = { ok: false; error?: string; candles: MockCandle[] };

export async function fetchYahooOhlc(
  yahooSymbol: string,
  timeframe: Timeframe,
): Promise<{ candles: MockCandle[]; error: string | null }> {
  if (!yahooSymbol) {
    return { candles: [], error: "Invalid symbol" };
  }
  const { interval, range } = timeframeToChartParams(timeframe);
  const key = `ohlc:${yahooSymbol}:${interval}:${range}`;

  try {
    const params = new URLSearchParams({
      symbol: yahooSymbol,
      interval,
      range,
    });
    const data = await cachedFetchJson<ChartApiOk | ChartApiErr>(
      key,
      TTL.ohlc,
      async () => {
        const res = await fetch(`/api/yahoo/chart?${params}`);
        return res.json() as Promise<ChartApiOk | ChartApiErr>;
      },
    );
    if (!data.ok) {
      return {
        candles: data.candles ?? [],
        error: data.error ?? "Data unavailable",
      };
    }
    return { candles: data.candles ?? [], error: null };
  } catch (e) {
    return {
      candles: [],
      error: e instanceof Error ? e.message : "Data unavailable",
    };
  }
}
