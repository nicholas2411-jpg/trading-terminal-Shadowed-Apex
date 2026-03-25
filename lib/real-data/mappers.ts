import type { MockFundamentals } from "@/lib/mock-assets";
import type { YahooQuoteDto } from "@/lib/real-data/types";

const EM = "—";

function fmtCompact(n: number | null, digits = 2): string {
  if (n === null || !Number.isFinite(n)) return EM;
  const abs = Math.abs(n);
  if (abs >= 1e12) return `${(n / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
  return n.toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function fmtVolShares(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return EM;
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B sh`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M sh`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(2)}K sh`;
  return `${Math.round(n)} sh`;
}

function fmtMult(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return EM;
  return `${n.toFixed(2)}×`;
}

function fmtPct(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return EM;
  return `${(n * 100).toFixed(2)}%`;
}

function fmtPe(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return EM;
  return `${n.toFixed(2)}×`;
}

export function quoteDtoToFundamentals(q: YahooQuoteDto): MockFundamentals {
  return {
    marketCap: fmtCompact(q.marketCap),
    volume: fmtVolShares(q.regularMarketVolume),
    high24h:
      q.regularMarketDayHigh != null
        ? fmtCompact(q.regularMarketDayHigh, 4)
        : EM,
    low24h:
      q.regularMarketDayLow != null
        ? fmtCompact(q.regularMarketDayLow, 4)
        : EM,
    pe: fmtPe(q.trailingPE),
    peRatio: fmtPe(q.trailingPE),
    pegRatio: q.pegRatio != null ? q.pegRatio.toFixed(2) : EM,
    evToEbitda: fmtMult(q.enterpriseToEbitda),
    roe: fmtPct(q.returnOnEquity),
    roa: fmtPct(q.returnOnAssets),
    profitMargin: fmtPct(q.profitMargins),
    priceToBook: fmtMult(q.priceToBook),
  };
}

export function quoteDtoDescription(q: YahooQuoteDto): string {
  const name = q.longName || q.shortName || q.symbol;
  return `${name} — delayed market data (Yahoo Finance). Figures are indicative and may be incomplete for some instruments.`;
}
