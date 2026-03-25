/**
 * Curated Yahoo Finance symbols across major exchanges (registry / screener / heatmap / search).
 * Each entry includes sector & industry classification; ETFs use sector "ETF" and industry "Index Fund".
 */

export type ExchangeRegion = "US" | "ASX" | "LSE" | "HK" | "JP" | "EU";

export type GlobalTickerKind = "stock" | "etf";

export type GlobalTickerEntry = {
  symbol: string;
  display: string;
  exchange: ExchangeRegion;
  type: GlobalTickerKind;
  sector: string;
  industry: string;
};

function stk(
  symbol: string,
  display: string,
  exchange: ExchangeRegion,
  sector: string,
  industry: string,
): GlobalTickerEntry {
  return { symbol, display, exchange, type: "stock", sector, industry };
}

function etf(
  symbol: string,
  display: string,
  exchange: ExchangeRegion,
): GlobalTickerEntry {
  return {
    symbol,
    display,
    exchange,
    type: "etf",
    sector: "ETF",
    industry: "Index Fund",
  };
}

export const GLOBAL_TICKERS: GlobalTickerEntry[] = [
  // US equities
  stk("AAPL", "Apple Inc.", "US", "Technology", "Consumer Electronics"),
  stk("MSFT", "Microsoft Corporation", "US", "Technology", "Software"),
  stk("AMZN", "Amazon.com Inc.", "US", "Consumer Cyclical", "Internet Retail"),
  stk("NVDA", "NVIDIA Corporation", "US", "Technology", "Semiconductors"),
  stk("TSLA", "Tesla Inc.", "US", "Consumer Cyclical", "Auto Manufacturers"),
  stk("META", "Meta Platforms Inc.", "US", "Communication Services", "Internet Content"),
  stk("GOOG", "Alphabet Inc. (Class C)", "US", "Communication Services", "Internet Content"),
  stk("JPM", "JPMorgan Chase & Co.", "US", "Financial Services", "Banks"),
  stk("V", "Visa Inc.", "US", "Financial Services", "Credit Services"),
  stk("MA", "Mastercard Inc.", "US", "Financial Services", "Credit Services"),
  stk("BRK-B", "Berkshire Hathaway Inc. (B)", "US", "Financial Services", "Insurance"),
  stk("NFLX", "Netflix Inc.", "US", "Communication Services", "Entertainment"),

  // ASX
  stk("BHP.AX", "BHP Group Limited", "ASX", "Materials", "Industrial Metals"),
  stk("CBA.AX", "Commonwealth Bank of Australia", "ASX", "Financial Services", "Banks"),
  stk("CSL.AX", "CSL Limited", "ASX", "Healthcare", "Biotechnology"),
  stk("NAB.AX", "National Australia Bank", "ASX", "Financial Services", "Banks"),
  stk("WBC.AX", "Westpac Banking Corporation", "ASX", "Financial Services", "Banks"),
  stk("ANZ.AX", "ANZ Group Holdings Limited", "ASX", "Financial Services", "Banks"),
  stk("TLS.AX", "Telstra Group Limited", "ASX", "Communication Services", "Telecom"),
  stk("WOW.AX", "Woolworths Group Limited", "ASX", "Consumer Defensive", "Grocery Retail"),
  stk("WES.AX", "Wesfarmers Limited", "ASX", "Consumer Cyclical", "Department Stores"),
  stk("QAN.AX", "Qantas Airways Limited", "ASX", "Industrials", "Airlines"),

  // LSE
  stk("VOD.L", "Vodafone Group Plc", "LSE", "Communication Services", "Telecom"),
  stk("HSBA.L", "HSBC Holdings Plc", "LSE", "Financial Services", "Banks"),
  stk("BP.L", "BP p.l.c.", "LSE", "Energy", "Oil & Gas Integrated"),
  stk("RIO.L", "Rio Tinto Plc", "LSE", "Materials", "Industrial Metals"),
  stk("GSK.L", "GSK plc", "LSE", "Healthcare", "Drug Manufacturers"),

  // Hong Kong
  stk("0700.HK", "Tencent Holdings Ltd.", "HK", "Communication Services", "Internet Content"),
  stk("0941.HK", "China Mobile Ltd.", "HK", "Communication Services", "Telecom"),
  stk("1299.HK", "AIA Group Ltd.", "HK", "Financial Services", "Insurance"),
  stk("0005.HK", "HSBC Holdings Plc", "HK", "Financial Services", "Banks"),

  // Japan
  stk("7203.T", "Toyota Motor Corporation", "JP", "Consumer Cyclical", "Auto Manufacturers"),
  stk("6758.T", "Sony Group Corporation", "JP", "Technology", "Consumer Electronics"),
  stk("9984.T", "SoftBank Group Corp.", "JP", "Communication Services", "Telecom"),
  stk("9432.T", "Nippon Telegraph and Telephone", "JP", "Communication Services", "Telecom"),

  // Europe
  stk("SAP.DE", "SAP SE", "EU", "Technology", "Software"),
  stk("BMW.DE", "Bayerische Motoren Werke AG", "EU", "Consumer Cyclical", "Auto Manufacturers"),
  stk("AIR.PA", "Airbus SE", "EU", "Industrials", "Aerospace & Defense"),
  stk("OR.PA", "L'Oréal S.A.", "EU", "Consumer Defensive", "Household & Personal Products"),
  stk("NESN.SW", "Nestlé S.A.", "EU", "Consumer Defensive", "Packaged Foods"),

  // US ETFs
  etf("SPY", "SPDR S&P 500 ETF Trust", "US"),
  etf("QQQ", "Invesco QQQ Trust", "US"),
  etf("VOO", "Vanguard S&P 500 ETF", "US"),
  etf("IVV", "iShares Core S&P 500 ETF", "US"),
  etf("DIA", "SPDR Dow Jones Industrial Average ETF", "US"),

  // ASX ETFs
  etf("VAS.AX", "Vanguard Australian Shares Index ETF", "ASX"),
  etf("VGS.AX", "Vanguard MSCI Index International Shares ETF", "ASX"),
  etf("IOZ.AX", "iShares Core S&P/ASX 200 ETF", "ASX"),

  // Regional ETFs (US-listed)
  etf("EWJ", "iShares MSCI Japan ETF", "US"),
  etf("EWG", "iShares MSCI Germany ETF", "US"),
  etf("EWU", "iShares MSCI United Kingdom ETF", "US"),
];

const YAHOO_SUFFIX = /\.(AX|L|HK|T|DE|PA|SW)$/i;

/**
 * Bare user input → Yahoo symbol for entries in {@link GLOBAL_TICKERS} (e.g. BHP → BHP.AX, 700 → 0700.HK).
 */
export function buildGlobalBareSymbolMap(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of GLOBAL_TICKERS) {
    const y = t.symbol.toUpperCase();
    const match = YAHOO_SUFFIX.exec(y);
    if (!match) continue;
    const bare = y.slice(0, -match[0].length);
    out[bare] = y;

    if (match[1].toUpperCase() === "HK" && /^\d+$/.test(bare)) {
      const unpadded = String(Number.parseInt(bare, 10));
      if (unpadded.length >= 3) {
        out[unpadded] = y;
      }
      const padded4 = bare.padStart(4, "0");
      if (padded4 !== bare) {
        out[padded4] = y;
      }
    }
  }
  return out;
}

/** Lazily built so `symbol-normalization` can import without circular init issues. */
let _bareMap: Record<string, string> | null = null;

export function getGlobalBareSymbolMap(): Record<string, string> {
  if (!_bareMap) {
    _bareMap = buildGlobalBareSymbolMap();
  }
  return _bareMap;
}
