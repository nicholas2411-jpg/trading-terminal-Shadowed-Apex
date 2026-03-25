"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ASSET_TYPE_LABEL, MOCK_ASSETS, type MockAsset } from "@/lib/mock-assets";
import { heatmapTileBackground, pctChangeTextClass } from "@/lib/heatmap-colors";
import { useHeatmapLivePrices } from "@/lib/hooks/useHeatmapLivePrices";
import { getMockSeedCloseForSymbol } from "@/lib/mock-price-seed";

function fmtPct(decimal: number): string {
  return `${(decimal * 100).toFixed(2)}%`;
}

type TileModel = {
  asset: MockAsset;
  lastPrice: number;
  seedClose: number;
  pctChange: number;
};

function buildTiles(liveBySymbol: Record<string, number>): TileModel[] {
  return MOCK_ASSETS.map((asset) => {
    const sym = asset.symbol.toUpperCase();
    const seedClose = getMockSeedCloseForSymbol(asset.symbol);
    const live = liveBySymbol[sym];
    const lastPrice =
      live !== undefined && Number.isFinite(live) ? live : seedClose;
    const pctChange =
      seedClose !== 0 && Number.isFinite(seedClose)
        ? (lastPrice - seedClose) / seedClose
        : 0;
    return { asset, lastPrice, seedClose, pctChange };
  });
}

export function HeatmapPanel() {
  const liveBySymbol = useHeatmapLivePrices();
  const tiles = useMemo(() => buildTiles(liveBySymbol), [liveBySymbol]);

  const tilesBySector = useMemo(() => {
    const map = new Map<string, TileModel[]>();
    for (const t of tiles) {
      const key = t.asset.sector.trim() || "Other";
      const list = map.get(key);
      if (list) list.push(t);
      else map.set(key, [t]);
    }
    return [...map.entries()].sort((a, b) =>
      a[0].localeCompare(b[0], undefined, { sensitivity: "base" }),
    );
  }, [tiles]);

  return (
    <div className="p-6">
      <h1 className="font-mono text-lg font-semibold tracking-tight text-[var(--terminal-text)]">
        Performance heatmap
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-[var(--terminal-muted)]">
        Global terminal registry (US, ASX, LSE, HK, Japan, EU, plus select
        instruments). Tiles use deterministic mock last prices vs seeded prior
        close. Informational only — not a trade surface.
      </p>

      <div className="mt-6 space-y-8">
        {tilesBySector.map(([sector, sectorTiles]) => (
          <section key={sector} aria-label={`Sector ${sector}`}>
            <h2 className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
              {sector}
            </h2>
            <div
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
              role="list"
              aria-label={`${sector} performance tiles`}
            >
              {sectorTiles.map(({ asset, pctChange }) => (
                <Link
                  key={asset.id}
                  href={`/asset/${encodeURIComponent(asset.symbol)}`}
                  role="listitem"
                  className="group flex min-h-[140px] flex-col justify-between rounded border border-black/20 p-4 shadow-sm outline-none transition-[transform,box-shadow] hover:z-10 hover:ring-2 hover:ring-[var(--terminal-accent)] focus-visible:ring-2 focus-visible:ring-[var(--terminal-accent)]"
                  style={{ backgroundColor: heatmapTileBackground(pctChange) }}
                >
                  <div>
                    <div className="font-mono text-2xl font-bold tracking-tight text-white drop-shadow-sm">
                      {asset.symbol}
                    </div>
                    <div className="mt-1 line-clamp-2 text-xs font-medium text-white/85 drop-shadow-sm">
                      {asset.name}
                    </div>
                    <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-white/60">
                      {ASSET_TYPE_LABEL[asset.type]}
                    </div>
                  </div>
                  <div
                    className={`mt-3 font-mono text-lg font-semibold tabular-nums drop-shadow-sm ${pctChangeTextClass(pctChange)}`}
                  >
                    {fmtPct(pctChange)}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-6 font-mono text-[10px] text-[var(--terminal-muted)]">
        Scale: −5% deep red → 0% neutral → +5% deep green (clamped).
      </p>
    </div>
  );
}
