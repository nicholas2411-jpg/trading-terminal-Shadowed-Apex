import type { AssetType } from "@/lib/mock-assets";

/** Normalized quote + fundamentals slice from Yahoo quoteSummary + v7 quote. */
export type YahooQuoteDto = {
  symbol: string;
  shortName: string | null;
  longName: string | null;
  quoteType: string | null;
  assetType: AssetType;
  currency: string | null;
  regularMarketPrice: number | null;
  regularMarketPreviousClose: number | null;
  regularMarketDayHigh: number | null;
  regularMarketDayLow: number | null;
  regularMarketVolume: number | null;
  marketCap: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  trailingPE: number | null;
  forwardPE: number | null;
  pegRatio: number | null;
  priceToBook: number | null;
  epsTrailingTwelveMonths: number | null;
  returnOnEquity: number | null;
  returnOnAssets: number | null;
  profitMargins: number | null;
  enterpriseToEbitda: number | null;
  enterpriseToRevenue: number | null;
  beta: number | null;
};

export type YahooCompactQuoteDto = {
  symbol: string;
  shortName: string | null;
  longName: string | null;
  regularMarketPrice: number | null;
  regularMarketPreviousClose: number | null;
};

export type YahooNewsItemDto = {
  title: string;
  link: string;
  publisher: string | null;
  publishedAt: number | null;
};

export type YahooSearchHitDto = {
  symbol: string;
  name: string;
  assetType: AssetType;
};
