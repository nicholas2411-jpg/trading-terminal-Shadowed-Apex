"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ASSET_TYPE_LABEL,
  MOCK_ASSETS,
  type AssetType,
  type MockAsset,
  type MockFundamentals,
} from "@/lib/mock-assets";
import {
  assetToScreenerRow,
  passesScreenerFilters,
  sortScreenerRows,
  type ScreenerMarginFilter,
  type ScreenerMarketCapFilter,
  type ScreenerPeFilter,
  type ScreenerRoeFilter,
  type ScreenerSectorFilter,
  type ScreenerSortKey,
  type ScreenerTypeFilter,
} from "@/lib/screener";

const selectClass =
  "mt-1 w-full rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2 py-1.5 font-mono text-[11px] text-[var(--terminal-text)]";

const labelClass =
  "block font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)]";

function screenerHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Deterministic mock fundamentals for screener filters (not live Yahoo data). */
function mockScreenerFundamentals(
  symbol: string,
  type: AssetType,
): MockFundamentals {
  const h = screenerHash(symbol);
  const na = "—";
  const capBillions = 0.3 + (h % 8000) / 100;
  const marketCap =
    capBillions >= 1000
      ? `$${(capBillions / 1000).toFixed(2)}T`
      : `$${capBillions.toFixed(1)}B`;
  const volume = `${((h % 900) + 50) / 10}M`;

  if (type !== "stock") {
    return {
      marketCap,
      volume,
      high24h: na,
      low24h: na,
      pe: na,
      peRatio: na,
      pegRatio: na,
      evToEbitda: na,
      roe: na,
      roa: na,
      profitMargin: na,
      priceToBook: na,
    };
  }

  const pe = 8 + (h % 48);
  const peFrac = h % 10;
  const peRatio = `${pe}.${peFrac}×`;
  return {
    marketCap,
    volume,
    high24h: na,
    low24h: na,
    pe: peRatio,
    peRatio,
    pegRatio: `${(1 + (h % 30) / 10).toFixed(1)}×`,
    evToEbitda: `${8 + (h % 25)}.${(h >> 3) % 10}×`,
    roe: `${5 + (h % 40)}.${h % 10}%`,
    roa: `${3 + (h % 25)}.${(h >> 2) % 10}%`,
    profitMargin: `${4 + (h % 35)}.${(h * 3) % 10}%`,
    priceToBook: `${1 + (h % 80) / 10}.${h % 10}×`,
  };
}

export function ScreenerPanel() {
  const assets = useMemo<MockAsset[]>(
    () =>
      MOCK_ASSETS.map((a) => ({
        ...a,
        fundamentals: mockScreenerFundamentals(a.symbol, a.type),
      })),
    [],
  );

  const sectorOptions = useMemo(() => {
    const set = new Set<string>();
    for (const a of MOCK_ASSETS) {
      if (a.sector.trim()) set.add(a.sector);
    }
    return [...set].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  }, []);

  const [typeFilter, setTypeFilter] = useState<ScreenerTypeFilter>("all");
  const [sectorFilter, setSectorFilter] = useState<ScreenerSectorFilter>("all");
  const [marketCapFilter, setMarketCapFilter] =
    useState<ScreenerMarketCapFilter>("all");
  const [peFilter, setPeFilter] = useState<ScreenerPeFilter>("all");
  const [roeFilter, setRoeFilter] = useState<ScreenerRoeFilter>("all");
  const [marginFilter, setMarginFilter] =
    useState<ScreenerMarginFilter>("all");
  const [sortKey, setSortKey] = useState<ScreenerSortKey>("marketCap");

  const rows = useMemo(
    () => assets.map(assetToScreenerRow),
    [assets],
  );

  const filtered = useMemo(
    () =>
      rows.filter((r) =>
        passesScreenerFilters(r, {
          type: typeFilter,
          sector: sectorFilter,
          marketCap: marketCapFilter,
          pe: peFilter,
          roe: roeFilter,
          margin: marginFilter,
        }),
      ),
    [
      rows,
      typeFilter,
      sectorFilter,
      marketCapFilter,
      peFilter,
      roeFilter,
      marginFilter,
    ],
  );

  const sorted = useMemo(
    () => sortScreenerRows(filtered, sortKey),
    [filtered, sortKey],
  );

  return (
    <div className="p-6">
      <h1 className="font-mono text-lg font-semibold tracking-tight text-[var(--terminal-text)]">
        Asset screener
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-[var(--terminal-muted)]">
        Same curated registry as the heatmap (multi-exchange equities plus a few
        crypto/FX/commodity symbols, and ETFs). Fundamentals here are deterministic mocks
        for filtering. Informational only, not tradable.
      </p>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="w-full shrink-0 space-y-4 rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] p-4 lg:w-56">
          <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
            Filters
          </h2>

          <div>
            <span className={labelClass}>Asset type</span>
            <select
              className={selectClass}
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as ScreenerTypeFilter)
              }
              aria-label="Asset type"
            >
              <option value="all">All</option>
              <option value="stock">Equity</option>
              <option value="crypto">Crypto</option>
              <option value="fx">FX</option>
              <option value="commodity">Commodity</option>
              <option value="etf">ETF</option>
            </select>
          </div>

          <div>
            <span className={labelClass}>Sector</span>
            <select
              className={selectClass}
              value={sectorFilter}
              onChange={(e) =>
                setSectorFilter(e.target.value as ScreenerSectorFilter)
              }
              aria-label="Sector"
            >
              <option value="all">All sectors</option>
              {sectorOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className={labelClass}>Market cap</span>
            <select
              className={selectClass}
              value={marketCapFilter}
              onChange={(e) =>
                setMarketCapFilter(e.target.value as ScreenerMarketCapFilter)
              }
              aria-label="Market cap"
            >
              <option value="all">All</option>
              <option value="gt10b">&gt; $10B</option>
              <option value="b1_10">$1B – $10B</option>
              <option value="lt1b">&lt; $1B</option>
            </select>
          </div>

          <div>
            <span className={labelClass}>P/E ratio</span>
            <select
              className={selectClass}
              value={peFilter}
              onChange={(e) =>
                setPeFilter(e.target.value as ScreenerPeFilter)
              }
              aria-label="P/E ratio"
            >
              <option value="all">All</option>
              <option value="lt15">&lt; 15</option>
              <option value="15_30">15 – 30</option>
              <option value="gt30">&gt; 30</option>
              <option value="none">— (no P/E)</option>
            </select>
          </div>

          <div>
            <span className={labelClass}>ROE</span>
            <select
              className={selectClass}
              value={roeFilter}
              onChange={(e) =>
                setRoeFilter(e.target.value as ScreenerRoeFilter)
              }
              aria-label="ROE"
            >
              <option value="all">All</option>
              <option value="gt10">&gt; 10%</option>
              <option value="gt20">&gt; 20%</option>
            </select>
          </div>

          <div>
            <span className={labelClass}>Profit margin</span>
            <select
              className={selectClass}
              value={marginFilter}
              onChange={(e) =>
                setMarginFilter(e.target.value as ScreenerMarginFilter)
              }
              aria-label="Profit margin"
            >
              <option value="all">All</option>
              <option value="gt10">&gt; 10%</option>
              <option value="gt20">&gt; 20%</option>
            </select>
          </div>

          <div>
            <span className={labelClass}>Sort by</span>
            <select
              className={selectClass}
              value={sortKey}
              onChange={(e) =>
                setSortKey(e.target.value as ScreenerSortKey)
              }
              aria-label="Sort by"
            >
              <option value="marketCap">Market cap (high → low)</option>
              <option value="symbol">Symbol (A → Z)</option>
              <option value="pe">P/E (high → low)</option>
              <option value="roe">ROE (high → low)</option>
              <option value="profitMargin">Profit margin (high → low)</option>
            </select>
          </div>
        </aside>

        <div className="min-w-0 flex-1 overflow-x-auto rounded border border-[var(--terminal-border)]">
          <table className="w-full min-w-[640px] border-collapse font-mono text-xs">
            <thead className="sticky top-0 z-10 bg-[var(--terminal-surface)] shadow-[0_1px_0_var(--terminal-border)]">
              <tr className="text-left text-[10px] font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
                <th className="px-3 py-2">Symbol</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Market cap</th>
                <th className="px-3 py-2">P/E</th>
                <th className="px-3 py-2">ROE</th>
                <th className="px-3 py-2">Profit margin</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-10 text-center text-[var(--terminal-muted)]"
                  >
                    No assets match the current filters.
                  </td>
                </tr>
              ) : (
                sorted.map(({ asset }) => {
                  const f = asset.fundamentals;
                  return (
                    <tr
                      key={asset.id}
                      className="border-t border-[var(--terminal-border)]"
                    >
                      <td className="px-3 py-2">
                        <Link
                          href={`/asset/${encodeURIComponent(asset.symbol)}`}
                          className="font-semibold text-[var(--terminal-accent)] hover:underline"
                        >
                          {asset.symbol}
                        </Link>
                      </td>
                      <td className="max-w-[200px] truncate px-3 py-2 text-[var(--terminal-muted)]">
                        {asset.name}
                      </td>
                      <td className="px-3 py-2 text-[var(--terminal-muted)]">
                        {ASSET_TYPE_LABEL[asset.type]}
                      </td>
                      <td className="px-3 py-2 tabular-nums">{f.marketCap}</td>
                      <td className="px-3 py-2 tabular-nums">{f.peRatio}</td>
                      <td className="px-3 py-2 tabular-nums">{f.roe}</td>
                      <td className="px-3 py-2 tabular-nums">
                        {f.profitMargin}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
