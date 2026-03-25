"use client";

import type { MockFundamentals } from "@/lib/mock-assets";

type FundamentalRowProps = {
  label: string;
  value: string;
  explanation: string;
};

function FundamentalRow({ label, value, explanation }: FundamentalRowProps) {
  return (
    <div className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] p-3">
      <div className="flex items-center justify-between gap-3 font-mono text-sm">
        <span className="text-[var(--terminal-muted)]">{label}</span>
        <span className="tabular-nums text-[var(--terminal-text)]">{value}</span>
      </div>
      <details className="mt-2 text-[11px] leading-relaxed text-[var(--terminal-muted)]">
        <summary className="cursor-pointer select-none font-medium text-[var(--terminal-accent)] hover:underline">
          What does this mean?
        </summary>
        <p className="mt-2">{explanation}</p>
      </details>
    </div>
  );
}

type FundamentalsPanelProps = {
  fundamentals: MockFundamentals;
  description: string;
  /** When set, shows a non-blocking notice (e.g. quote summary failed). */
  dataUnavailable?: string | null;
  /** Registry sector / industry (non-price classification). */
  classification?: { sector: string; industry: string } | null;
};

export function FundamentalsPanel({
  fundamentals,
  description,
  dataUnavailable,
  classification,
}: FundamentalsPanelProps) {
  return (
    <section className="mt-8" aria-label="Fundamentals">
      <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
        Fundamentals
      </h2>
      {classification ? (
        <div className="mb-4 grid gap-2 rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] p-3 font-mono text-[11px] sm:grid-cols-2">
          <div className="flex justify-between gap-2">
            <span className="text-[var(--terminal-muted)]">Sector</span>
            <span className="text-right text-[var(--terminal-text)]">
              {classification.sector}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[var(--terminal-muted)]">Industry</span>
            <span className="text-right text-[var(--terminal-text)]">
              {classification.industry}
            </span>
          </div>
        </div>
      ) : null}
      {dataUnavailable ? (
        <p className="mb-3 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1.5 font-mono text-[11px] text-amber-200/90">
          Data unavailable: {dataUnavailable}. Values below may be registry placeholders.
        </p>
      ) : null}
      <p className="mb-4 text-sm leading-relaxed text-[var(--terminal-text)]">{description}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <FundamentalRow
          label="Market cap"
          value={fundamentals.marketCap}
          explanation="The total value of all outstanding shares (or notional for non-equities). Helps compare size; not investment advice."
        />
        <FundamentalRow
          label="Volume"
          value={fundamentals.volume}
          explanation="Trading activity in the session or 24h window, depending on asset class. Higher volume can mean more liquidity."
        />
        <FundamentalRow
          label="24h high"
          value={fundamentals.high24h}
          explanation="Highest traded price in the recent window; framing varies by asset (e.g. crypto vs equities)."
        />
        <FundamentalRow
          label="24h low"
          value={fundamentals.low24h}
          explanation="Lowest traded price in the recent window; use with high to see the range."
        />
        <FundamentalRow
          label="P/E"
          value={fundamentals.pe}
          explanation="Price divided by earnings per share where applicable; not meaningful for some instruments (shown as —)."
        />
      </div>
    </section>
  );
}
