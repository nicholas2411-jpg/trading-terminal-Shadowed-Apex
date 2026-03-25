import type { Time } from "lightweight-charts";
import type { MockCandle } from "@/lib/mock-ohlc";

export type LinePoint = { time: Time; value: number };

export const DEFAULT_PERIOD = 14;

/** Simple moving average of close; first point at index `period - 1`. */
export function sma(ohlc: MockCandle[], period: number): LinePoint[] {
  if (ohlc.length < period) return [];
  const out: LinePoint[] = [];
  for (let i = period - 1; i < ohlc.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += ohlc[i - j]!.close;
    }
    out.push({ time: ohlc[i]!.time, value: sum / period });
  }
  return out;
}

/** EMA of close; seeds with SMA at index `period - 1`, then continues. */
export function ema(ohlc: MockCandle[], period: number): LinePoint[] {
  if (ohlc.length < period) return [];
  const k = 2 / (period + 1);
  const out: LinePoint[] = [];
  let emaVal = 0;
  for (let i = 0; i < ohlc.length; i++) {
    if (i === period - 1) {
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += ohlc[i - j]!.close;
      }
      emaVal = sum / period;
      out.push({ time: ohlc[i]!.time, value: emaVal });
    } else if (i > period - 1) {
      emaVal = ohlc[i]!.close * k + emaVal * (1 - k);
      out.push({ time: ohlc[i]!.time, value: emaVal });
    }
  }
  return out;
}

/**
 * Wilder RSI(period). First value at bar index `period` (after `period` price changes).
 */
export function rsi(ohlc: MockCandle[], period: number): LinePoint[] {
  if (ohlc.length < period + 1) return [];
  const closes = ohlc.map((c) => c.close);
  const deltas: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    deltas.push(closes[i]! - closes[i - 1]!);
  }

  let avgGain = 0;
  let avgLoss = 0;
  for (let i = 0; i < period; i++) {
    const d = deltas[i]!;
    avgGain += d > 0 ? d : 0;
    avgLoss += d < 0 ? -d : 0;
  }
  avgGain /= period;
  avgLoss /= period;

  const out: LinePoint[] = [];
  const rs0 = avgLoss === 0 ? 100 : avgGain / avgLoss;
  out.push({ time: ohlc[period]!.time, value: 100 - 100 / (1 + rs0) });

  for (let i = period; i < deltas.length; i++) {
    const d = deltas[i]!;
    const gain = d > 0 ? d : 0;
    const loss = d < 0 ? -d : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    out.push({ time: ohlc[i + 1]!.time, value: 100 - 100 / (1 + rs) });
  }
  return out;
}
