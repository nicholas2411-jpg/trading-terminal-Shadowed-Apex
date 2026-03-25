"use client";

import { MetricTooltip } from "@/components/MetricTooltip";

type Sentiment = "Bullish" | "Neutral" | "Bearish";

type NewsItem = {
  headline: string;
  timestamp: string;
  summary: string;
  readMore: string;
  sentiment?: Sentiment;
};

const PLACEHOLDER_NEWS: NewsItem[] = [
  {
    headline: "Markets steady as traders weigh macro data",
    timestamp: "2025-03-24T14:32:00Z",
    summary: "Indices drift in a tight range ahead of key inflation prints this week.",
    readMore:
      "Placeholder body: Strategists note low conviction and light positioning into month-end. Volatility indexes remain subdued compared with prior quarters. This copy stands in for a full article or wire story.",
    sentiment: "Neutral",
  },
  {
    headline: "Sector rotation hints at defensive tilt",
    timestamp: "2025-03-24T11:05:00Z",
    summary: "Utilities and staples outperform as growth names take a breather.",
    readMore:
      "Placeholder body: Flow data shows modest rebalancing from high-beta names into dividend-heavy sectors. Analysts caution that one session does not confirm a trend. Replace with licensed news summaries in production.",
    sentiment: "Bearish",
  },
  {
    headline: "Earnings preview: focus on margins and guidance",
    timestamp: "2025-03-23T22:15:00Z",
    summary: "Desk note: expect questions on cost structure and FY outlook on the call.",
    readMore:
      "Placeholder body: Consensus has drifted slightly lower post pre-announcements from peers. Options markets imply a wider than usual one-day move. Educational: earnings calls can move prices when guidance changes.",
    sentiment: "Bullish",
  },
  {
    headline: "FX desk: dollar mixed after central-bank commentary",
    timestamp: "2025-03-23T16:40:00Z",
    summary: "G10 pairs chop in a headline-driven session with no single catalyst.",
    readMore:
      "Placeholder body: Traders parsed remarks for timing of future policy shifts; liquidity was patchy in the overlap. This item has no sentiment tag to show a plain row variant.",
  },
  {
    headline: "Commodities: energy complex tracks supply headlines",
    timestamp: "2025-03-23T09:00:00Z",
    summary: "Crude benchmarks oscillate on inventory chatter and geopolitical risk premium.",
    readMore:
      "Placeholder body: Inventories, OPEC+ guidance, and demand outlook from major importers remain the dominant narratives. Wire services would attribute moves to specific headlines here.",
    sentiment: "Neutral",
  },
];

const sentimentClass: Record<Sentiment, string> = {
  Bullish:
    "border-[var(--terminal-accent)]/50 bg-[var(--terminal-accent)]/10 text-[var(--terminal-accent)]",
  Neutral: "border-[var(--terminal-border)] bg-[var(--terminal-surface-elevated)] text-[var(--terminal-muted)]",
  Bearish: "border-red-400/40 bg-red-500/10 text-red-300",
};

function formatTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(d);
  } catch {
    return iso;
  }
}

function SentimentPill({ sentiment }: { sentiment: Sentiment }) {
  return (
    <MetricTooltip
      label="Sentiment tag"
      description="Placeholder: not from a real model. In production, sentiment might summarize tone of the headline or body using rules or NLP."
    >
      <span
        className={`inline-flex rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide ${sentimentClass[sentiment]}`}
      >
        {sentiment}
      </span>
    </MetricTooltip>
  );
}

type NewsPanelProps = {
  /** Display name from the mock asset registry (e.g. company or product name). */
  assetName: string;
};

export function NewsPanel({ assetName }: NewsPanelProps) {
  return (
    <section className="mt-8" aria-label="News (placeholder)">
      <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
        {assetName ? `News for ${assetName}` : "News"}
      </h2>
      <ul className="space-y-3">
        {PLACEHOLDER_NEWS.map((item) => (
          <li
            key={item.headline}
            className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="min-w-0 flex-1 font-mono text-sm font-semibold leading-snug text-[var(--terminal-text)]">
                {item.headline}
              </h3>
              {item.sentiment ? <SentimentPill sentiment={item.sentiment} /> : null}
            </div>
            <p className="mt-1 font-mono text-[11px] text-[var(--terminal-muted)]">
              {formatTimestamp(item.timestamp)}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--terminal-text)]">{item.summary}</p>
            <details className="mt-3 text-[11px] leading-relaxed text-[var(--terminal-muted)]">
              <summary className="cursor-pointer select-none font-medium text-[var(--terminal-accent)] hover:underline">
                Read more
              </summary>
              <p className="mt-2 border-t border-[var(--terminal-border)] pt-2">{item.readMore}</p>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
