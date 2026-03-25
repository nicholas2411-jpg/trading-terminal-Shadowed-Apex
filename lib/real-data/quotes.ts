import { cachedFetchJson, TTL } from "@/lib/real-data/cache";
import type { YahooCompactQuoteDto } from "@/lib/real-data/types";

type QuotesApiOk = { ok: true; quotes: YahooCompactQuoteDto[] };
type QuotesApiErr = { ok: false; error?: string; quotes: YahooCompactQuoteDto[] };

export async function fetchYahooQuotes(
  symbols: string[],
): Promise<{
  bySymbol: Record<string, YahooCompactQuoteDto>;
  error: string | null;
}> {
  const list = [...new Set(symbols.map((s) => s.trim().toUpperCase()).filter(Boolean))];
  if (list.length === 0) {
    return { bySymbol: {}, error: null };
  }
  const key = `quotes:${list.sort().join(",")}`;

  try {
    const data = await cachedFetchJson<QuotesApiOk | QuotesApiErr>(
      key,
      TTL.quotes,
      async () => {
        const res = await fetch(
          `/api/yahoo/quotes?symbols=${encodeURIComponent(list.join(","))}`,
        );
        return res.json() as Promise<QuotesApiOk | QuotesApiErr>;
      },
    );
    if (!data.ok) {
      return { bySymbol: {}, error: data.error ?? "Data unavailable" };
    }
    const bySymbol: Record<string, YahooCompactQuoteDto> = {};
    for (const q of data.quotes ?? []) {
      if (q.symbol) {
        bySymbol[q.symbol.toUpperCase()] = q;
      }
    }
    return { bySymbol, error: null };
  } catch (e) {
    return {
      bySymbol: {},
      error: e instanceof Error ? e.message : "Data unavailable",
    };
  }
}
