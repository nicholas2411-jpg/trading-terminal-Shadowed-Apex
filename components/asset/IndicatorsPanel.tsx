"use client";

import { useMemo } from "react";
import { MetricTooltip } from "@/components/MetricTooltip";
import { DEFAULT_PERIOD, ema, rsi, sma, type LinePoint } from "@/lib/indicators";
import type { MockCandle } from "@/lib/mock-ohlc";

function lastValue(series: LinePoint[]): number | null {
  if (series.length === 0) return null;
  return series[series.length - 1]!.value;
}

type IndicatorsPanelProps = {
  ohlc: MockCandle[];
  showSma: boolean;
  setShowSma: (v: boolean) => void;
  showEma: boolean;
  setShowEma: (v: boolean) => void;
  showRsi: boolean;
  setShowRsi: (v: boolean) => void;
};

export function IndicatorsPanel({
  ohlc,
  showSma,
  setShowSma,
  showEma,
  setShowEma,
  showRsi,
  setShowRsi,
}: IndicatorsPanelProps) {
  const smaData = useMemo(() => sma(ohlc, DEFAULT_PERIOD), [ohlc]);
  const emaData = useMemo(() => ema(ohlc, DEFAULT_PERIOD), [ohlc]);
  const rsiData = useMemo(() => rsi(ohlc, DEFAULT_PERIOD), [ohlc]);

  const lastSma = lastValue(smaData);
  const lastEma = lastValue(emaData);
  const lastRsi = lastValue(rsiData);

  return (
    <section className="mt-6" aria-label="Technical indicators">
      <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
        Indicators
      </h2>
      <ul className="space-y-3 font-mono text-sm">
        <li className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-3 py-2">
          <MetricTooltip
            label={`SMA (${DEFAULT_PERIOD})`}
            description="Simple Moving Average: unweighted mean of the last N closes. Smoother than raw price; lags trends."
          >
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={showSma}
                onChange={(e) => setShowSma(e.target.checked)}
                className="size-3.5 accent-[var(--terminal-accent)]"
              />
              <span className="text-[var(--terminal-text)]">SMA ({DEFAULT_PERIOD})</span>
            </label>
          </MetricTooltip>
          <span className="tabular-nums text-[var(--terminal-muted)]">
            {showSma && lastSma !== null ? lastSma.toFixed(2) : "—"}
          </span>
        </li>
        <li className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-3 py-2">
          <MetricTooltip
            label={`EMA (${DEFAULT_PERIOD})`}
            description="Exponential Moving Average: weights recent prices more. Reacts faster than SMA with the same period."
          >
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={showEma}
                onChange={(e) => setShowEma(e.target.checked)}
                className="size-3.5 accent-[var(--terminal-accent)]"
              />
              <span className="text-[var(--terminal-text)]">EMA ({DEFAULT_PERIOD})</span>
            </label>
          </MetricTooltip>
          <span className="tabular-nums text-[var(--terminal-muted)]">
            {showEma && lastEma !== null ? lastEma.toFixed(2) : "—"}
          </span>
        </li>
        <li className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-3 py-2">
          <MetricTooltip
            label={`RSI (${DEFAULT_PERIOD})`}
            description="Relative Strength Index: 0–100 momentum oscillator. High/low levels are often used as overbought/oversold hints (not signals)."
          >
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={showRsi}
                onChange={(e) => setShowRsi(e.target.checked)}
                className="size-3.5 accent-[var(--terminal-accent)]"
              />
              <span className="text-[var(--terminal-text)]">RSI ({DEFAULT_PERIOD})</span>
            </label>
          </MetricTooltip>
          <span className="tabular-nums text-[var(--terminal-muted)]">
            {showRsi && lastRsi !== null ? lastRsi.toFixed(2) : "—"}
          </span>
        </li>
      </ul>
    </section>
  );
}
