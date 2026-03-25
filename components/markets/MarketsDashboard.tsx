"use client";

import Link from "next/link";
import { useMemo } from "react";
import { MiniHeatmapGrid } from "@/components/markets/MiniHeatmapGrid";
import {
  DASHBOARD_COMMODITIES,
  DASHBOARD_FX,
  DASHBOARD_INDICES,
  type DashboardIndexRow,
} from "@/lib/markets/dashboard-instruments";
import { MOCK_ASSETS } from "@/lib/mock-assets";
import { getMockSeedCloseForSymbol } from "@/lib/mock-price-seed";
import { usePortfolioLivePrices } from "@/lib/hooks/usePortfolioLivePrices";

function fmtPrice(n: number): string {
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

function fmtPct(decimal: number): string {
  const s = `${(decimal * 100).toFixed(2)}%`;
  return decimal >= 0 ? `+${s}` : s;
}

function pctClass(decimal: number): string {
  if (!Number.isFinite(decimal) || decimal === 0) {
    return "text-[var(--terminal-muted)]";
  }
  return decimal > 0 ? "text-emerald-400" : "text-red-400";
}

function QuoteTable({
  title,
  rows,
  liveBySymbol,
}: {
  title: string;
  rows: DashboardIndexRow[];
  liveBySymbol: Record<string, number>;
}) {
  return (
    <section className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] p-4">
      <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
        {title}
      </h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[320px] border-collapse font-mono text-xs">
          <thead>
            <tr className="border-b border-[var(--terminal-border)] text-left text-[10px] uppercase tracking-wide text-[var(--terminal-muted)]">
              <th className="pb-2 pr-3 font-semibold">Name</th>
              <th className="pb-2 pr-3 font-semibold">Symbol</th>
              <th className="pb-2 pr-3 font-semibold">Region</th>
              <th className="pb-2 pr-3 font-semibold tabular-nums">Last</th>
              <th className="pb-2 font-semibold tabular-nums">Chg %</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const sym = r.symbol.toUpperCase();
              const seed = getMockSeedCloseForSymbol(r.symbol);
              const live = liveBySymbol[sym];
              const last =
                live !== undefined && Number.isFinite(live) ? live : seed;
              const pct =
                seed !== 0 && Number.isFinite(seed)
                  ? (last - seed) / seed
                  : 0;
              return (
                <tr
                  key={r.symbol}
                  className="border-t border-[var(--terminal-border)]/80"
                >
                  <td className="py-2 pr-3 text-[var(--terminal-text)]">
                    {r.label}
                  </td>
                  <td className="py-2 pr-3">
                    <Link
                      href={`/asset/${encodeURIComponent(r.symbol)}`}
                      className="font-semibold text-[var(--terminal-accent)] hover:underline"
                    >
                      {r.symbol}
                    </Link>
                  </td>
                  <td className="py-2 pr-3 text-[var(--terminal-muted)]">
                    {r.region}
                  </td>
                  <td className="py-2 pr-3 tabular-nums text-[var(--terminal-text)]">
                    {fmtPrice(last)}
                  </td>
                  <td className={`py-2 tabular-nums font-medium ${pctClass(pct)}`}>
                    {fmtPct(pct)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const quickLinkClass =
  "inline-flex items-center justify-center rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)] transition-colors hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]";

export function MarketsDashboard() {
  const miniAssets = useMemo(
    () =>
      MOCK_ASSETS.filter((a) => a.type === "stock" || a.type === "etf").slice(
        0,
        12,
      ),
    [],
  );

  const allSymbols = useMemo(() => {
    const set = new Set<string>();
    for (const r of DASHBOARD_INDICES) set.add(r.symbol.trim());
    for (const r of DASHBOARD_FX) set.add(r.symbol.trim());
    for (const r of DASHBOARD_COMMODITIES) set.add(r.symbol.trim());
    for (const a of miniAssets) set.add(a.symbol.trim());
    return [...set];
  }, [miniAssets]);

  const liveBySymbol = usePortfolioLivePrices(allSymbols);

  return (
    <div className="p-6">
      <h1 className="font-mono text-lg font-semibold tracking-tight text-[var(--terminal-text)]">
        Markets overview
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-[var(--terminal-muted)]">
        Snapshot of major indices, FX, commodities, and a compact registry heatmap.
        Prices are mock (seed + live random walk), same engine as portfolio and heatmap.
      </p>

      <div className="mt-6 flex flex-col gap-6">
        <QuoteTable
          title="Global indices"
          rows={DASHBOARD_INDICES}
          liveBySymbol={liveBySymbol}
        />
        <QuoteTable
          title="FX majors"
          rows={DASHBOARD_FX}
          liveBySymbol={liveBySymbol}
        />
        <QuoteTable
          title="Commodities"
          rows={DASHBOARD_COMMODITIES}
          liveBySymbol={liveBySymbol}
        />

        <section className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] p-4">
          <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
            Mini heatmap (12 tickers)
          </h2>
          <p className="mt-1 text-[11px] text-[var(--terminal-muted)]">
            First dozen equities &amp; ETFs from the registry.
          </p>
          <div className="mt-3">
            <MiniHeatmapGrid assets={miniAssets} liveBySymbol={liveBySymbol} />
          </div>
        </section>

        <section className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] p-4">
          <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
            Quick links
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/heatmap" className={quickLinkClass}>
              Heatmap
            </Link>
            <Link href="/screener" className={quickLinkClass}>
              Screener
            </Link>
            <Link href="/portfolio" className={quickLinkClass}>
              Portfolio
            </Link>
            <Link href="/settings" className={quickLinkClass}>
              Settings
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
