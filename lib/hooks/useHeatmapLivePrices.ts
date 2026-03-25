"use client";

import { useMemo } from "react";
import { MOCK_ASSETS } from "@/lib/mock-assets";
import { usePortfolioLivePrices } from "@/lib/hooks/usePortfolioLivePrices";

/** Live mock last prices for all registry assets on the heatmap (same engine as portfolio). */
export function useHeatmapLivePrices() {
  const symbols = useMemo(() => MOCK_ASSETS.map((a) => a.symbol), []);
  return usePortfolioLivePrices(symbols);
}
