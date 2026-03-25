"use client";

import { MetricTooltip } from "@/components/MetricTooltip";
import { ASSET_TYPE_LABEL, type AssetType } from "@/lib/mock-assets";

type AssetHeaderProps = {
  symbol: string;
  name: string;
  assetType: AssetType;
  /** Registry classification (shown under the display name). */
  sector?: string | null;
  industry?: string | null;
  /** Delayed last (regularMarketPrice). */
  lastPrice: number | null;
  /** Prior session close (regularMarketPreviousClose). */
  previousClose: number | null;
  /** Decimal change, e.g. 0.012 for +1.2%. */
  pctChange: number | null;
  currency?: string | null;
  marketCap?: string | null;
  volume?: string | null;
  dayHigh?: string | null;
  dayLow?: string | null;
  week52High?: string | null;
  week52Low?: string | null;
  quoteError?: string | null;
};

function fmtPrice(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "—";
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

function fmtPct(decimal: number | null): string {
  if (decimal === null || !Number.isFinite(decimal)) return "—";
  const s = `${(decimal * 100).toFixed(2)}%`;
  return decimal >= 0 ? `+${s}` : s;
}

function pctClass(decimal: number | null): string {
  if (decimal === null || !Number.isFinite(decimal) || decimal === 0) {
    return "text-[var(--terminal-muted)]";
  }
  return decimal > 0 ? "text-emerald-400" : "text-red-400";
}

export function AssetHeader({
  symbol,
  name,
  assetType,
  sector,
  industry,
  lastPrice,
  previousClose,
  pctChange,
  currency,
  marketCap,
  volume,
  dayHigh,
  dayLow,
  week52High,
  week52Low,
  quoteError,
}: AssetHeaderProps) {
  const curLabel = currency ? `${currency} last` : "Last";

  return (
    <header className="border-b border-[var(--terminal-border)] pb-4">
      <div className="flex flex-wrap items-baseline gap-3">
        <h1 className="font-mono text-2xl font-bold tracking-tight text-[var(--terminal-text)]">
          {symbol}
        </h1>
        <span className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface-elevated)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)]">
          {ASSET_TYPE_LABEL[assetType]}
        </span>
      </div>
      <p className="mt-1 font-mono text-sm text-[var(--terminal-muted)]">{name}</p>
      {sector && industry ? (
        <p className="mt-1 font-mono text-xs text-[var(--terminal-muted)]">
          <span className="text-[var(--terminal-text)]">{sector}</span>
          <span className="mx-1.5 text-[var(--terminal-border)]">·</span>
          <span>{industry}</span>
        </p>
      ) : null}
      {quoteError ? (
        <p className="mt-2 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1.5 font-mono text-[11px] text-amber-200/90">
          Data unavailable: {quoteError}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-baseline gap-8 font-mono text-sm">
        <div className="flex flex-wrap items-baseline gap-2">
          <MetricTooltip
            label="Last price"
            description="Delayed last traded price from the quote feed (~15 min delay typical for free Yahoo data)."
          >
            <span className="text-[var(--terminal-muted)]">{curLabel}</span>
          </MetricTooltip>
          <span className="tabular-nums text-lg font-semibold text-[var(--terminal-text)]">
            {fmtPrice(lastPrice)}
          </span>
        </div>
        <div className="flex flex-wrap items-baseline gap-2">
          <MetricTooltip
            label="Change %"
            description={`Percent change versus prior regular-session close (${fmtPrice(previousClose)}).`}
          >
            <span className="text-[var(--terminal-muted)]">Chg %</span>
          </MetricTooltip>
          <span
            className={`tabular-nums text-lg font-semibold ${pctClass(pctChange)}`}
          >
            {fmtPct(pctChange)}
          </span>
        </div>
      </div>
      <dl className="mt-4 grid max-w-2xl gap-2 font-mono text-[11px] text-[var(--terminal-muted)] sm:grid-cols-2">
        {marketCap ? (
          <div className="flex justify-between gap-2 border-b border-[var(--terminal-border)]/60 pb-1">
            <dt>Mkt cap</dt>
            <dd className="tabular-nums text-[var(--terminal-text)]">{marketCap}</dd>
          </div>
        ) : null}
        {volume ? (
          <div className="flex justify-between gap-2 border-b border-[var(--terminal-border)]/60 pb-1">
            <dt>Volume</dt>
            <dd className="tabular-nums text-[var(--terminal-text)]">{volume}</dd>
          </div>
        ) : null}
        {dayHigh && dayLow ? (
          <div className="flex justify-between gap-2 border-b border-[var(--terminal-border)]/60 pb-1">
            <dt>Day range</dt>
            <dd className="tabular-nums text-[var(--terminal-text)]">
              {dayLow} – {dayHigh}
            </dd>
          </div>
        ) : null}
        {week52High && week52Low ? (
          <div className="flex justify-between gap-2 border-b border-[var(--terminal-border)]/60 pb-1">
            <dt>52w range</dt>
            <dd className="tabular-nums text-[var(--terminal-text)]">
              {week52Low} – {week52High}
            </dd>
          </div>
        ) : null}
      </dl>
    </header>
  );
}
