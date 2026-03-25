"use client";

import { MetricTooltip } from "@/components/MetricTooltip";
import type { MockValuationMetrics } from "@/lib/mock-assets";

type MetricRowConfig = {
  key: keyof MockValuationMetrics;
  label: string;
  tooltip: string;
  details: string;
};

const METRICS: MetricRowConfig[] = [
  {
    key: "peRatio",
    label: "P/E",
    tooltip:
      "Price-to-earnings: share price divided by earnings per share. A common valuation shorthand; not comparable across sectors without context.",
    details:
      "Trailing or forward P/E depends on the data vendor. High-growth names often trade at higher multiples.",
  },
  {
    key: "pegRatio",
    label: "PEG",
    tooltip:
      "Price/earnings-to-growth: P/E divided by expected earnings growth. Attempts to adjust for growth; estimates vary.",
    details:
      "PEG compares valuation to expected growth; estimates vary by source. Below ~1 is sometimes cited as ‘cheaper’ vs growth—rules of thumb are not universal.",
  },
  {
    key: "evToEbitda",
    label: "EV / EBITDA",
    tooltip:
      "Enterprise value to EBITDA. Compares firm value (debt-aware) to operating earnings before some non-cash charges.",
    details:
      "Useful for capital-structure-heavy businesses; definitions of EBITDA differ by source.",
  },
  {
    key: "roe",
    label: "ROE",
    tooltip:
      "Return on equity: net income as a percentage of shareholders’ equity. Signals how efficiently equity capital generates profit.",
    details:
      "ROE can be inflated by leverage; compare within industry and over time.",
  },
  {
    key: "roa",
    label: "ROA",
    tooltip:
      "Return on assets: net income relative to total assets. Describes how efficiently the company uses its asset base.",
    details:
      "Asset-heavy vs asset-light businesses are not directly comparable on raw ROA.",
  },
  {
    key: "profitMargin",
    label: "Profit margin",
    tooltip:
      "Net profit as a percent of revenue. Shows how much of each sales dollar becomes bottom-line profit.",
    details:
      "Margin mix varies by sector; compare peers and trends over time.",
  },
  {
    key: "priceToBook",
    label: "P/B",
    tooltip:
      "Price-to-book: market price per share divided by book value per share. Often discussed for banks and asset-heavy firms.",
    details:
      "Book value is accounting-based and may diverge from economic value.",
  },
];

type ValuationPanelProps = {
  valuation: MockValuationMetrics;
  dataUnavailable?: string | null;
};

export function ValuationPanel({ valuation, dataUnavailable }: ValuationPanelProps) {
  return (
    <section className="mt-8" aria-label="Valuation and quality">
      <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
        Valuation & quality
      </h2>
      {dataUnavailable ? (
        <p className="mb-3 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1.5 font-mono text-[11px] text-amber-200/90">
          Data unavailable: {dataUnavailable}. Metrics below may be registry placeholders.
        </p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {METRICS.map((row) => (
          <div
            key={row.key}
            className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] p-3"
          >
            <div className="flex items-center justify-between gap-3 font-mono text-sm">
              <MetricTooltip label={row.label} description={row.tooltip}>
                <span className="text-[var(--terminal-muted)]">{row.label}</span>
              </MetricTooltip>
              <span className="tabular-nums text-[var(--terminal-text)]">
                {valuation[row.key]}
              </span>
            </div>
            <details className="mt-2 text-[11px] leading-relaxed text-[var(--terminal-muted)]">
              <summary className="cursor-pointer select-none font-medium text-[var(--terminal-accent)] hover:underline">
                What does this mean?
              </summary>
              <p className="mt-2">{row.details}</p>
            </details>
          </div>
        ))}
      </div>
    </section>
  );
}
