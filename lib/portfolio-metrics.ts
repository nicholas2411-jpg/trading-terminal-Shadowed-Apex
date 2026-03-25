import type { PortfolioPosition } from "@/lib/stores/portfolio-store";

export type PositionWithMarket = PortfolioPosition & {
  currentPrice: number;
  marketValue: number;
  costBasis: number;
  unrealizedPnl: number;
  pnlPct: number | null;
};

export function enrichPosition(
  p: PortfolioPosition,
  currentPrice: number,
): PositionWithMarket {
  const marketValue = p.quantity * currentPrice;
  const costBasis = p.quantity * p.avgPrice;
  const unrealizedPnl = marketValue - costBasis;
  const pnlPct =
    costBasis !== 0 && Number.isFinite(costBasis)
      ? unrealizedPnl / costBasis
      : null;
  return {
    ...p,
    currentPrice,
    marketValue,
    costBasis,
    unrealizedPnl,
    pnlPct,
  };
}

export function sumTotals(rows: PositionWithMarket[]): {
  marketValue: number;
  unrealizedPnl: number;
  absCostBasis: number;
  pnlPct: number | null;
} {
  let marketValue = 0;
  let unrealizedPnl = 0;
  let absCostBasis = 0;
  for (const r of rows) {
    marketValue += r.marketValue;
    unrealizedPnl += r.unrealizedPnl;
    absCostBasis += Math.abs(r.costBasis);
  }
  const pnlPct =
    absCostBasis > 1e-9 ? unrealizedPnl / absCostBasis : null;
  return { marketValue, unrealizedPnl, absCostBasis, pnlPct };
}
