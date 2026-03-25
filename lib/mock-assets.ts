import type { Timeframe } from "@/lib/mock-ohlc";
import { GLOBAL_TICKERS } from "@/lib/registry/global-tickers";
import { normalizeSymbol } from "@/lib/symbol-normalization";

export type AssetType = "stock" | "crypto" | "fx" | "commodity" | "etf";

export const ASSET_TYPE_LABEL: Record<AssetType, string> = {
  stock: "Stock",
  crypto: "Crypto",
  fx: "FX",
  commodity: "Commodity",
  etf: "ETF",
};

/** Placeholder fundamentals shown in the asset detail panel (strings for display). */
export type MockFundamentals = {
  marketCap: string;
  volume: string;
  high24h: string;
  low24h: string;
  pe: string;
  peRatio: string;
  pegRatio: string;
  evToEbitda: string;
  roe: string;
  roa: string;
  profitMargin: string;
  priceToBook: string;
};

/** Slice passed to `ValuationPanel` (all fields from fundamentals). */
export type MockValuationMetrics = Pick<
  MockFundamentals,
  | "peRatio"
  | "pegRatio"
  | "evToEbitda"
  | "roe"
  | "roa"
  | "profitMargin"
  | "priceToBook"
>;

export function toValuationMetrics(f: MockFundamentals): MockValuationMetrics {
  return {
    peRatio: f.peRatio,
    pegRatio: f.pegRatio,
    evToEbitda: f.evToEbitda,
    roe: f.roe,
    roa: f.roa,
    profitMargin: f.profitMargin,
    priceToBook: f.priceToBook,
  };
}

export type MockAsset = {
  id: string;
  symbol: string;
  name: string;
  type: AssetType;
  sector: string;
  industry: string;
  fundamentals: MockFundamentals;
  description: string;
  defaultTimeframe: Timeframe;
};

function norm(s: string): string {
  return s.trim().toUpperCase();
}

const NA = "—";

/** Placeholder row until Yahoo quote summary fills the panels. */
const PLACEHOLDER_FUNDAMENTALS: MockFundamentals = {
  marketCap: NA,
  volume: NA,
  high24h: NA,
  low24h: NA,
  pe: NA,
  peRatio: NA,
  pegRatio: NA,
  evToEbitda: NA,
  roe: NA,
  roa: NA,
  profitMargin: NA,
  priceToBook: NA,
};

function slugFromSymbol(symbol: string): string {
  return symbol
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const GLOBAL_STOCK_ASSETS: MockAsset[] = GLOBAL_TICKERS.map((t) => ({
  id: slugFromSymbol(t.symbol),
  symbol: t.symbol,
  name: t.display,
  type: t.type === "etf" ? ("etf" as const) : ("stock" as const),
  sector: t.sector,
  industry: t.industry,
  defaultTimeframe: "3M" as Timeframe,
  description: `${t.display} (${t.exchange}) — delayed quotes and fundamentals load from Yahoo Finance.`,
  fundamentals: { ...PLACEHOLDER_FUNDAMENTALS },
}));

/** Non-equity instruments (Yahoo symbols); same placeholder fundamentals. */
const REGISTRY_EXTRAS: MockAsset[] = [
  {
    id: "btc-usd",
    symbol: "BTC-USD",
    name: "Bitcoin",
    type: "crypto",
    sector: "Crypto",
    industry: "Digital Asset",
    defaultTimeframe: "1D",
    description: "Cryptocurrency — delayed data from Yahoo Finance.",
    fundamentals: { ...PLACEHOLDER_FUNDAMENTALS },
  },
  {
    id: "eth-usd",
    symbol: "ETH-USD",
    name: "Ethereum",
    type: "crypto",
    sector: "Crypto",
    industry: "Digital Asset",
    defaultTimeframe: "1W",
    description: "Cryptocurrency — delayed data from Yahoo Finance.",
    fundamentals: { ...PLACEHOLDER_FUNDAMENTALS },
  },
  {
    id: "eurusd-x",
    symbol: "EURUSD=X",
    name: "EUR/USD",
    type: "fx",
    sector: "FX",
    industry: "Currency Pair",
    defaultTimeframe: "1M",
    description: "FX pair — delayed data from Yahoo Finance.",
    fundamentals: { ...PLACEHOLDER_FUNDAMENTALS },
  },
  {
    id: "gc-f",
    symbol: "GC=F",
    name: "Gold (COMEX)",
    type: "commodity",
    sector: "Commodities",
    industry: "Precious Metals",
    defaultTimeframe: "1Y",
    description: "Gold futures — delayed data from Yahoo Finance.",
    fundamentals: { ...PLACEHOLDER_FUNDAMENTALS },
  },
  {
    id: "cl-f",
    symbol: "CL=F",
    name: "Crude Oil (NYMEX)",
    type: "commodity",
    sector: "Commodities",
    industry: "Energy Futures",
    defaultTimeframe: "1M",
    description: "Crude oil futures — delayed data from Yahoo Finance.",
    fundamentals: { ...PLACEHOLDER_FUNDAMENTALS },
  },
];

/**
 * Terminal registry: curated multi-exchange stocks plus a small set of crypto/FX/commodity Yahoo symbols.
 * All market data is loaded live from Yahoo; these rows are metadata + placeholders only.
 */
export const MOCK_ASSETS: MockAsset[] = [
  ...GLOBAL_STOCK_ASSETS,
  ...REGISTRY_EXTRAS,
];

/** Re-export curated stock list (Yahoo symbols) for screens that only need equities. */
export { GLOBAL_TICKERS } from "@/lib/registry/global-tickers";
export type { ExchangeRegion, GlobalTickerEntry } from "@/lib/registry/global-tickers";

/**
 * Case-insensitive substring match on symbol, name, and type.
 * Empty query returns all registry assets (browse mode).
 */
export function searchMockAssets(rawQuery: string): MockAsset[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [...MOCK_ASSETS];
  return MOCK_ASSETS.filter(
    (a) =>
      a.symbol.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.type.toLowerCase().includes(q),
  );
}

/** Case-insensitive lookup; matches exact Yahoo symbol or normalized alias (e.g. BTC → BTC-USD). */
export function getAssetBySymbol(raw: string): MockAsset | undefined {
  const key = norm(raw);
  if (!key) return undefined;
  const direct = MOCK_ASSETS.find((a) => norm(a.symbol) === key);
  if (direct) return direct;
  const yahoo = normalizeSymbol(raw);
  const yk = norm(yahoo);
  return MOCK_ASSETS.find((a) => norm(a.symbol) === yk);
}

/**
 * Resolve metadata for an asset route. Unknown tickers get generic placeholder data so deep links still render.
 */
export function getAssetOrFallback(symbol: string): MockAsset {
  const found = getAssetBySymbol(symbol);
  if (found) return found;
  const s = norm(symbol) || "UNKNOWN";
  return {
    id: `unknown-${s.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    symbol: s,
    name: s,
    type: "stock",
    sector: "Unclassified",
    industry: "—",
    defaultTimeframe: "1M",
    description:
      "Not in the curated registry. If Yahoo recognizes this symbol, delayed data may still load.",
    fundamentals: { ...PLACEHOLDER_FUNDAMENTALS },
  };
}
