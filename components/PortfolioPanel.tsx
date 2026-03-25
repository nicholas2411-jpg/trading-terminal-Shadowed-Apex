"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { usePortfolioLivePrices } from "@/lib/hooks/usePortfolioLivePrices";
import { getMockSeedCloseForSymbol } from "@/lib/mock-price-seed";
import {
  enrichPosition,
  sumTotals,
  type PositionWithMarket,
} from "@/lib/portfolio-metrics";
import { getAssetOrFallback } from "@/lib/mock-assets";
import { usePortfolioStore } from "@/lib/stores/portfolio-store";

function fmtMoney(n: number): string {
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function fmtQty(n: number): string {
  return n.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

function fmtPct(p: number | null): string {
  if (p === null || !Number.isFinite(p)) return "—";
  return `${(p * 100).toFixed(2)}%`;
}

function pnlClass(v: number): string {
  if (v > 0) return "text-emerald-400";
  if (v < 0) return "text-red-400";
  return "text-[var(--terminal-muted)]";
}

export function PortfolioPanel() {
  const positions = usePortfolioStore((s) => s.positions);
  const removePosition = usePortfolioStore((s) => s.removePosition);
  const clearAll = usePortfolioStore((s) => s.clearAll);

  useEffect(() => {
    void usePortfolioStore.persist.rehydrate();
  }, []);

  const symbols = useMemo(
    () => positions.map((p) => p.symbol),
    [positions],
  );

  const liveBySymbol = usePortfolioLivePrices(symbols);

  const rows: PositionWithMarket[] = useMemo(
    () =>
      positions.map((p) => {
        const sym = p.symbol.toUpperCase();
        const live = liveBySymbol[sym];
        const seed = getMockSeedCloseForSymbol(p.symbol);
        const currentPrice =
          live !== undefined && Number.isFinite(live) ? live : seed;
        return enrichPosition(p, currentPrice);
      }),
    [positions, liveBySymbol],
  );

  const totals = sumTotals(rows);

  return (
    <div className="p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-mono text-lg font-semibold tracking-tight text-[var(--terminal-text)]">
          Portfolio
        </h1>
        {positions.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              if (
                typeof window !== "undefined" &&
                window.confirm("Remove all positions?")
              ) {
                clearAll();
              }
            }}
            className="self-start rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)] transition-colors hover:border-red-400/50 hover:text-red-300"
          >
            Clear all
          </button>
        ) : null}
      </div>
      <p className="mt-1 max-w-xl text-sm text-[var(--terminal-muted)]">
        Positions and unrealized P/L use delayed last prices (Yahoo Finance v7
        quote), refreshed on a short interval. Not a trade surface.
      </p>

      <div className="mt-6 overflow-x-auto rounded border border-[var(--terminal-border)]">
        <table className="w-full min-w-[880px] border-collapse font-mono text-xs">
          <thead>
            <tr className="border-b border-[var(--terminal-border)] bg-[var(--terminal-surface)] text-left text-[10px] font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
              <th className="px-3 py-2">Symbol</th>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2 text-right">Qty</th>
              <th className="px-3 py-2 text-right">Avg</th>
              <th className="px-3 py-2 text-right">Last</th>
              <th className="px-3 py-2 text-right">Mkt value</th>
              <th className="px-3 py-2 text-right">U. P/L</th>
              <th className="px-3 py-2 text-right">P/L %</th>
              <th className="px-2 py-2 w-10" aria-label="Remove" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-3 py-8 text-center text-[var(--terminal-muted)]"
                >
                  No positions yet. Open an asset and use{" "}
                  <span className="text-[var(--terminal-text)]">
                    Add position
                  </span>
                  .
                </td>
              </tr>
            ) : (
              rows.map((r) => {
                const meta = getAssetOrFallback(r.symbol);
                return (
                  <tr
                    key={r.id}
                    className="border-b border-[var(--terminal-border)] last:border-b-0"
                  >
                    <td className="px-3 py-2">
                      <Link
                        href={`/asset/${encodeURIComponent(r.symbol)}`}
                        className="font-semibold text-[var(--terminal-accent)] hover:underline"
                      >
                        {r.symbol}
                      </Link>
                    </td>
                    <td className="max-w-[200px] truncate px-3 py-2 text-[var(--terminal-muted)]">
                      {meta.name}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {fmtQty(r.quantity)}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {fmtMoney(r.avgPrice)}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-[var(--terminal-text)]">
                      {fmtMoney(r.currentPrice)}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {fmtMoney(r.marketValue)}
                    </td>
                    <td
                      className={`px-3 py-2 text-right tabular-nums ${pnlClass(r.unrealizedPnl)}`}
                    >
                      {fmtMoney(r.unrealizedPnl)}
                    </td>
                    <td
                      className={`px-3 py-2 text-right tabular-nums ${pnlClass(r.unrealizedPnl)}`}
                    >
                      {fmtPct(r.pnlPct)}
                    </td>
                    <td className="px-2 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => removePosition(r.id)}
                        className="rounded border border-[var(--terminal-border)] px-1.5 py-0.5 text-[var(--terminal-muted)] transition-colors hover:border-red-400/60 hover:text-red-300"
                        aria-label={`Remove ${r.symbol}`}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          {rows.length > 0 ? (
            <tfoot>
              <tr className="border-t border-[var(--terminal-border)] bg-[var(--terminal-surface)] font-semibold">
                <td
                  colSpan={5}
                  className="px-3 py-2 text-right uppercase tracking-wide text-[var(--terminal-muted)]"
                >
                  Totals
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {fmtMoney(totals.marketValue)}
                </td>
                <td
                  className={`px-3 py-2 text-right tabular-nums ${pnlClass(totals.unrealizedPnl)}`}
                >
                  {fmtMoney(totals.unrealizedPnl)}
                </td>
                <td
                  className={`px-3 py-2 text-right tabular-nums ${pnlClass(totals.unrealizedPnl)}`}
                >
                  {fmtPct(totals.pnlPct)}
                </td>
                <td />
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </div>
  );
}
