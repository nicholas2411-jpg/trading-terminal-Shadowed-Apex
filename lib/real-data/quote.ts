import { cachedFetchJson, TTL } from "@/lib/real-data/cache";
import type { YahooQuoteDto } from "@/lib/real-data/types";

type QuoteApiOk = { ok: true; quote: YahooQuoteDto };
type QuoteApiErr = { ok: false; error?: string; quote: null };

export async function fetchYahooQuote(
  yahooSymbol: string,
): Promise<{ quote: YahooQuoteDto | null; error: string | null }> {
  if (!yahooSymbol) {
    return { quote: null, error: "Invalid symbol" };
  }
  const key = `quote:${yahooSymbol}`;

  try {
    const data = await cachedFetchJson<QuoteApiOk | QuoteApiErr>(
      key,
      TTL.fundamentals,
      async () => {
        const res = await fetch(
          `/api/yahoo/quote?symbol=${encodeURIComponent(yahooSymbol)}`,
        );
        return res.json() as Promise<QuoteApiOk | QuoteApiErr>;
      },
    );
    if (!data.ok || !data.quote) {
      return {
        quote: null,
        error: data.error ?? "Data unavailable",
      };
    }
    return { quote: data.quote, error: null };
  } catch (e) {
    return {
      quote: null,
      error: e instanceof Error ? e.message : "Data unavailable",
    };
  }
}
