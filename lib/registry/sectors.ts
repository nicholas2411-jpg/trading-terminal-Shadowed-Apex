import { GLOBAL_TICKERS, type GlobalTickerEntry } from "@/lib/registry/global-tickers";

/** Sector + industry for a listed symbol (from {@link GLOBAL_TICKERS}). */
export type SectorIndustry = {
  sector: string;
  industry: string;
};

/**
 * Map Yahoo symbol (uppercase) → sector & industry for every entry in {@link GLOBAL_TICKERS}.
 */
export function buildSymbolSectorIndustryMap(
  tickers: GlobalTickerEntry[],
): Record<string, SectorIndustry> {
  const out: Record<string, SectorIndustry> = {};
  for (const t of tickers) {
    out[t.symbol.toUpperCase()] = { sector: t.sector, industry: t.industry };
  }
  return out;
}

export const SYMBOL_SECTOR_INDUSTRY: Record<string, SectorIndustry> =
  buildSymbolSectorIndustryMap(GLOBAL_TICKERS);
