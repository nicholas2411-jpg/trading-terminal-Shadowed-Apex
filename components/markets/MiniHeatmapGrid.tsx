"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ASSET_TYPE_LABEL, type MockAsset } from "@/lib/mock-assets";
import { heatmapTileBackground, pctChangeTextClass } from "@/lib/heatmap-colors";
import { getMockSeedCloseForSymbol } from "@/lib/mock-price-seed";

function fmtPct(decimal: number): string {
  return `${(decimal * 100).toFixed(2)}%`;
}

type MiniHeatmapGridProps = {
  assets: MockAsset[];
  liveBySymbol: Record<string, number>;
};

/** Compact heatmap tiles (mock prices + seed-based % change). */
export function MiniHeatmapGrid({
  assets,
  liveBySymbol,
}: MiniHeatmapGridProps) {
  const tiles = useMemo(
    () =>
      assets.map((asset) => {
        const sym = asset.symbol.toUpperCase();
        const seedClose = getMockSeedCloseForSymbol(asset.symbol);
        const live = liveBySymbol[sym];
        const lastPrice =
          live !== undefined && Number.isFinite(live) ? live : seedClose;
        const pctChange =
          seedClose !== 0 && Number.isFinite(seedClose)
            ? (lastPrice - seedClose) / seedClose
            : 0;
        return { asset, pctChange };
      }),
    [assets, liveBySymbol],
  );

  return (
    <div
      className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
      role="list"
      aria-label="Mini heatmap"
    >
      {tiles.map(({ asset, pctChange }) => (
        <Link
          key={asset.id}
          href={`/asset/${encodeURIComponent(asset.symbol)}`}
          role="listitem"
          className="flex min-h-[72px] flex-col justify-between rounded border border-black/20 p-2 text-left shadow-sm outline-none transition-[transform,box-shadow] hover:z-10 hover:ring-2 hover:ring-[var(--terminal-accent)] focus-visible:ring-2 focus-visible:ring-[var(--terminal-accent)]"
          style={{ backgroundColor: heatmapTileBackground(pctChange) }}
        >
          <div>
            <div className="font-mono text-sm font-bold tracking-tight text-white drop-shadow-sm">
              {asset.symbol}
            </div>
            <div className="mt-0.5 line-clamp-1 text-[9px] font-medium text-white/80 drop-shadow-sm">
              {asset.name}
            </div>
            <div className="mt-0.5 font-mono text-[8px] uppercase tracking-wider text-white/55">
              {ASSET_TYPE_LABEL[asset.type]}
            </div>
          </div>
          <div
            className={`mt-1 font-mono text-xs font-semibold tabular-nums drop-shadow-sm ${pctChangeTextClass(pctChange)}`}
          >
            {fmtPct(pctChange)}
          </div>
        </Link>
      ))}
    </div>
  );
}
