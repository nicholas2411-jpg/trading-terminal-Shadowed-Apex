import type { AssetType } from "@/lib/mock-assets";
import type {
  YahooCompactQuoteDto,
  YahooNewsItemDto,
  YahooQuoteDto,
  YahooSearchHitDto,
} from "@/lib/real-data/types";
import type { MockCandle } from "@/lib/mock-ohlc";

function num(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "object" && v !== null && "raw" in v) {
    const r = (v as { raw?: unknown }).raw;
    if (typeof r === "number" && Number.isFinite(r)) return r;
  }
  return null;
}

export function mapYahooQuoteType(qt: string | null | undefined): AssetType {
  const u = (qt || "").toUpperCase();
  if (u === "CRYPTOCURRENCY") return "crypto";
  if (u === "CURRENCY") return "fx";
  if (u === "FUTURE" || u === "COMMODITY") return "commodity";
  if (u.includes("ETF")) return "etf";
  return "stock";
}

export function parseQuoteSummary(
  symbol: string,
  data: unknown,
): YahooQuoteDto | null {
  if (!data || typeof data !== "object") return null;
  const root = data as {
    quoteSummary?: {
      error?: { description?: string };
      result?: unknown[];
    };
  };
  const qs = root.quoteSummary;
  if (!qs || qs.error) return null;
  const first = qs.result?.[0] as Record<string, unknown> | undefined;
  if (!first) return null;

  const price = first.price as Record<string, unknown> | undefined;
  const sd = first.summaryDetail as Record<string, unknown> | undefined;
  const dks = first.defaultKeyStatistics as Record<string, unknown> | undefined;
  const fd = first.financialData as Record<string, unknown> | undefined;

  const qt =
    (price?.quoteType as string | undefined) ??
    (first.quoteType as string | undefined) ??
    null;

  return {
    symbol,
    shortName: (price?.shortName as string) ?? null,
    longName: (price?.longName as string) ?? null,
    quoteType: qt,
    assetType: mapYahooQuoteType(qt),
    currency: (price?.currency as string) ?? null,
    regularMarketPrice: num(price?.regularMarketPrice),
    regularMarketPreviousClose: num(price?.regularMarketPreviousClose),
    regularMarketDayHigh: num(price?.regularMarketDayHigh),
    regularMarketDayLow: num(price?.regularMarketDayLow),
    regularMarketVolume: num(price?.regularMarketVolume),
    marketCap: num(price?.marketCap),
    fiftyTwoWeekHigh: num(sd?.fiftyTwoWeekHigh ?? price?.fiftyTwoWeekHigh),
    fiftyTwoWeekLow: num(sd?.fiftyTwoWeekLow ?? price?.fiftyTwoWeekLow),
    trailingPE: num(sd?.trailingPE),
    forwardPE: num(sd?.forwardPE),
    pegRatio: num(dks?.pegRatio),
    priceToBook: num(defaultKeyStatOrSummary(dks, sd, "priceToBook")),
    epsTrailingTwelveMonths: num(dks?.trailingEps),
    returnOnEquity: num(fd?.returnOnEquity),
    returnOnAssets: num(fd?.returnOnAssets),
    profitMargins: num(fd?.profitMargins),
    enterpriseToEbitda: num(fd?.enterpriseToEbitda ?? dks?.enterpriseToEbitda),
    enterpriseToRevenue: num(fd?.enterpriseToRevenue),
    beta: num(dks?.beta),
  };
}

function defaultKeyStatOrSummary(
  dks: Record<string, unknown> | undefined,
  sd: Record<string, unknown> | undefined,
  key: string,
): unknown {
  return dks?.[key] ?? sd?.[key];
}

export function parseChart(data: unknown): MockCandle[] {
  if (!data || typeof data !== "object") return [];
  const chart = (data as { chart?: { error?: unknown; result?: unknown[] } })
    .chart;
  if (!chart?.result?.length) return [];
  const r0 = chart.result[0] as {
    timestamp?: number[];
    indicators?: { quote?: Array<Record<string, (number | null)[]>> };
  };
  const ts = r0.timestamp;
  const q = r0.indicators?.quote?.[0];
  if (!ts?.length || !q) return [];

  const open = q.open ?? [];
  const high = q.high ?? [];
  const low = q.low ?? [];
  const close = q.close ?? [];
  const out: MockCandle[] = [];

  for (let i = 0; i < ts.length; i++) {
    const t = ts[i]!;
    const o = open[i];
    const c = close[i];
    if (o == null || c == null || !Number.isFinite(o) || !Number.isFinite(c)) {
      continue;
    }
    const h = high[i] ?? o;
    const l = low[i] ?? o;
    out.push({
      time: t as MockCandle["time"],
      open: o,
      high: h ?? o,
      low: l ?? o,
      close: c,
    });
  }
  return out;
}

export function parseQuoteResponse(data: unknown): YahooCompactQuoteDto[] {
  if (!data || typeof data !== "object") return [];
  const qr = (data as { quoteResponse?: { result?: unknown[] } }).quoteResponse;
  const rows = qr?.result;
  if (!Array.isArray(rows)) return [];

  return rows.map((row) => {
    const r = row as Record<string, unknown>;
    const sym = String(r.symbol ?? "");
    return {
      symbol: sym,
      shortName: (r.shortName as string) ?? null,
      longName: (r.longName as string) ?? null,
      regularMarketPrice:
        typeof r.regularMarketPrice === "number"
          ? r.regularMarketPrice
          : null,
      regularMarketPreviousClose:
        typeof r.regularMarketPreviousClose === "number"
          ? r.regularMarketPreviousClose
          : null,
    };
  });
}

export function parseSearch(data: unknown): YahooSearchHitDto[] {
  if (!data || typeof data !== "object") return [];
  const quotes = (data as { quotes?: unknown[] }).quotes;
  if (!Array.isArray(quotes)) return [];

  const out: YahooSearchHitDto[] = [];
  for (const q of quotes) {
    const r = q as Record<string, unknown>;
    const sym = String(r.symbol ?? "").trim();
    if (!sym) continue;
    const name =
      (r.longname as string) ||
      (r.shortname as string) ||
      (r.name as string) ||
      sym;
    const qt = (r.quoteType as string) || (r.typeDisp as string) || "";
    out.push({
      symbol: sym,
      name,
      assetType: mapYahooQuoteType(qt),
    });
  }
  return out;
}

export function parseNewsSearch(data: unknown): YahooNewsItemDto[] {
  if (!data || typeof data !== "object") return [];
  const news = (data as { news?: unknown[] }).news;
  if (!Array.isArray(news)) return [];

  return news.map((n) => {
    const r = n as Record<string, unknown>;
    return {
      title: String(r.title ?? ""),
      link: String(r.link ?? ""),
      publisher: r.publisher != null ? String(r.publisher) : null,
      publishedAt:
        typeof r.providerPublishTime === "number"
          ? r.providerPublishTime * 1000
          : null,
    };
  });
}
