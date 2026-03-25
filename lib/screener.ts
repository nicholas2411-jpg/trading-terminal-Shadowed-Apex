import type { AssetType, MockAsset } from "@/lib/mock-assets";

const EM_DASH = "—";

export function isFundamentalNA(s: string): boolean {
  const t = s.trim();
  return !t || t === EM_DASH || t === "-";
}

/** Market cap in billions USD for comparisons. */
export function parseMarketCapBillions(raw: string): number | null {
  if (isFundamentalNA(raw)) return null;
  const compact = raw.replace(/,/g, "").replace(/^\$/, "").trim();
  const m = /^([\d.]+)\s*([TtBbMm])?$/i.exec(compact);
  if (!m) return null;
  const n = Number.parseFloat(m[1]!);
  if (!Number.isFinite(n)) return null;
  const suf = (m[2] || "B").toUpperCase();
  if (suf === "T") return n * 1000;
  if (suf === "B") return n;
  if (suf === "M") return n / 1000;
  return n;
}

/** Trailing × or plain number. */
export function parsePeRatio(raw: string): number | null {
  if (isFundamentalNA(raw)) return null;
  const n = Number.parseFloat(raw.replace(/×/g, "").replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
}

/** Percentage points, e.g. "147.2%" → 147.2 */
export function parsePercentPoints(raw: string): number | null {
  if (isFundamentalNA(raw)) return null;
  const n = Number.parseFloat(raw.replace(/%/g, "").replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
}

export type ScreenerTypeFilter = "all" | AssetType;

/** "all" or a specific sector string from registry assets. */
export type ScreenerSectorFilter = "all" | string;

export type ScreenerMarketCapFilter = "all" | "gt10b" | "b1_10" | "lt1b";

export type ScreenerPeFilter = "all" | "lt15" | "15_30" | "gt30" | "none";

export type ScreenerRoeFilter = "all" | "gt10" | "gt20";

export type ScreenerMarginFilter = "all" | "gt10" | "gt20";

export type ScreenerSortKey =
  | "symbol"
  | "marketCap"
  | "pe"
  | "roe"
  | "profitMargin";

export type ScreenerRow = {
  asset: MockAsset;
  capB: number | null;
  pe: number | null;
  roe: number | null;
  margin: number | null;
};

export function assetToScreenerRow(asset: MockAsset): ScreenerRow {
  const f = asset.fundamentals;
  return {
    asset,
    capB: parseMarketCapBillions(f.marketCap),
    pe: parsePeRatio(f.peRatio),
    roe: parsePercentPoints(f.roe),
    margin: parsePercentPoints(f.profitMargin),
  };
}

export function passesScreenerFilters(
  row: ScreenerRow,
  filters: {
    type: ScreenerTypeFilter;
    sector: ScreenerSectorFilter;
    marketCap: ScreenerMarketCapFilter;
    pe: ScreenerPeFilter;
    roe: ScreenerRoeFilter;
    margin: ScreenerMarginFilter;
  },
): boolean {
  const { asset, capB, pe, roe, margin } = row;

  if (filters.type !== "all" && asset.type !== filters.type) {
    return false;
  }

  if (filters.sector !== "all" && asset.sector !== filters.sector) {
    return false;
  }

  if (filters.marketCap !== "all") {
    if (capB === null) return false;
    if (filters.marketCap === "gt10b" && !(capB > 10)) return false;
    if (filters.marketCap === "b1_10" && !(capB >= 1 && capB <= 10)) {
      return false;
    }
    if (filters.marketCap === "lt1b" && !(capB < 1)) return false;
  }

  if (filters.pe !== "all") {
    if (filters.pe === "none") {
      if (pe !== null) return false;
    } else if (pe === null) {
      return false;
    } else if (filters.pe === "lt15" && !(pe < 15)) return false;
    else if (filters.pe === "15_30" && !(pe >= 15 && pe <= 30)) return false;
    else if (filters.pe === "gt30" && !(pe > 30)) return false;
  }

  if (filters.roe !== "all") {
    if (roe === null) return false;
    if (filters.roe === "gt10" && !(roe > 10)) return false;
    if (filters.roe === "gt20" && !(roe > 20)) return false;
  }

  if (filters.margin !== "all") {
    if (margin === null) return false;
    if (filters.margin === "gt10" && !(margin > 10)) return false;
    if (filters.margin === "gt20" && !(margin > 20)) return false;
  }

  return true;
}

function compareNullable(
  a: number | null,
  b: number | null,
  dir: "asc" | "desc",
): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  const c = a - b;
  return dir === "asc" ? c : -c;
}

/** Sort direction per key: symbol A→Z asc; others desc for “largest first”. */
export function sortScreenerRows(
  rows: ScreenerRow[],
  sortKey: ScreenerSortKey,
): ScreenerRow[] {
  const copy = [...rows];
  if (sortKey === "symbol") {
    copy.sort((a, b) =>
      a.asset.symbol.localeCompare(b.asset.symbol, undefined, {
        sensitivity: "base",
      }),
    );
    return copy;
  }
  if (sortKey === "marketCap") {
    copy.sort((a, b) => compareNullable(a.capB, b.capB, "desc"));
    return copy;
  }
  if (sortKey === "pe") {
    copy.sort((a, b) => compareNullable(a.pe, b.pe, "desc"));
    return copy;
  }
  if (sortKey === "roe") {
    copy.sort((a, b) => compareNullable(a.roe, b.roe, "desc"));
    return copy;
  }
  copy.sort((a, b) => compareNullable(a.margin, b.margin, "desc"));
  return copy;
}
