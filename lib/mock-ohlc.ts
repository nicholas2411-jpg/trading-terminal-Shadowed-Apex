import type { Time, UTCTimestamp } from "lightweight-charts";

/** OHLC bar shape compatible with Lightweight Charts `CandlestickSeries`. */
export type MockCandle = {
  time: Time;
  open: number;
  high: number;
  low: number;
  close: number;
};

export type Timeframe = "1D" | "1W" | "1M" | "3M" | "1Y";

const DAY_SEC = 86400;
const WEEK_SEC = 7 * DAY_SEC;

function utc(sec: number): UTCTimestamp {
  return sec as UTCTimestamp;
}

/**
 * Deterministic random-walk OHLC. `stepSec` added after each bar (calendar for next bar start).
 * When `skipWeekends`, skip Sat/Sun when advancing `sec` (for daily equity-style mocks).
 */
function buildOhlcSeries(options: {
  count: number;
  startUtcSec: number;
  stepSec: number;
  phase: number;
  skipWeekends: boolean;
}): MockCandle[] {
  const { count, startUtcSec, stepSec, phase, skipWeekends } = options;
  let prevClose = 405.0 + phase * 0.37;
  const out: MockCandle[] = [];
  let sec = startUtcSec;

  while (out.length < count) {
    if (skipWeekends) {
      const dow = new Date(sec * 1000).getUTCDay();
      if (dow === 0 || dow === 6) {
        sec += DAY_SEC;
        continue;
      }
    }

    const i = out.length;
    const open = Math.round(prevClose * 100) / 100;
    const delta =
      Math.sin((i + phase) * 0.53) * 2.6 + (((i + phase) % 5) - 2) * 0.52;
    const close = Math.round((open + delta) * 100) / 100;
    const high =
      Math.round((Math.max(open, close) + 1.15 + (i % 3) * 0.22) * 100) / 100;
    const low =
      Math.round((Math.min(open, close) - 1.25 - (i % 4) * 0.18) * 100) / 100;

    out.push({
      time: utc(sec),
      open,
      high,
      low,
      close,
    });
    prevClose = close;
    sec += stepSec;
  }

  return out;
}

/** Intraday session: 28 × 10m bars (UTCTimestamp), one trading day. */
const MOCK_1D = buildOhlcSeries({
  count: 28,
  startUtcSec: Math.floor(Date.UTC(2024, 5, 4, 13, 30, 0) / 1000),
  stepSec: 600,
  phase: 11,
  skipWeekends: false,
});

/** ~1 week of daily weekday bars. */
const MOCK_1W = buildOhlcSeries({
  count: 22,
  startUtcSec: Math.floor(Date.UTC(2024, 4, 6, 21, 0, 0) / 1000),
  stepSec: DAY_SEC,
  phase: 22,
  skipWeekends: true,
});

/** ~1 month of daily weekday bars. */
const MOCK_1M = buildOhlcSeries({
  count: 24,
  startUtcSec: Math.floor(Date.UTC(2024, 4, 6, 21, 0, 0) / 1000),
  stepSec: DAY_SEC,
  phase: 33,
  skipWeekends: true,
});

/** ~3 months of daily weekday bars. */
const MOCK_3M = buildOhlcSeries({
  count: 68,
  startUtcSec: Math.floor(Date.UTC(2024, 2, 4, 21, 0, 0) / 1000),
  stepSec: DAY_SEC,
  phase: 44,
  skipWeekends: true,
});

/** ~1 year: weekly bars (Tuesday anchor + 7d steps). */
const MOCK_1Y = buildOhlcSeries({
  count: 52,
  startUtcSec: Math.floor(Date.UTC(2023, 5, 6, 16, 0, 0) / 1000),
  stepSec: WEEK_SEC,
  phase: 55,
  skipWeekends: false,
});

export const MOCK_OHLC_BY_TIMEFRAME: Record<Timeframe, MockCandle[]> = {
  "1D": MOCK_1D,
  "1W": MOCK_1W,
  "1M": MOCK_1M,
  "3M": MOCK_3M,
  "1Y": MOCK_1Y,
};

/** @deprecated Use `MOCK_OHLC_BY_TIMEFRAME[timeframe]` (default chart range: 1M). */
export const MOCK_OHLC = MOCK_OHLC_BY_TIMEFRAME["1M"];

export const TIMEFRAMES: readonly Timeframe[] = ["1D", "1W", "1M", "3M", "1Y"];

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * Placeholder OHLC for a comparison symbol: same bar structure as the shared mock series,
 * scaled by a deterministic factor so overlays differ per ticker.
 */
export function getCompareOhlc(symbol: string, timeframe: Timeframe): MockCandle[] {
  const base = MOCK_OHLC_BY_TIMEFRAME[timeframe];
  let h = 0;
  for (let i = 0; i < symbol.length; i++) {
    h = (h + symbol.charCodeAt(i) * (i + 1)) % 19;
  }
  const factor = 1 + h * 0.011;
  return base.map((bar) => ({
    time: bar.time,
    open: round3(bar.open * factor),
    high: round3(bar.high * factor),
    low: round3(bar.low * factor),
    close: round3(bar.close * factor),
  }));
}
