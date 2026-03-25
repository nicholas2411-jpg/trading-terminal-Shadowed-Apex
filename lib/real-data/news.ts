import { cachedFetchJson, TTL } from "@/lib/real-data/cache";
import type { YahooNewsItemDto } from "@/lib/real-data/types";

type NewsApiOk = { ok: true; items: YahooNewsItemDto[] };
type NewsApiErr = { ok: false; error?: string; items: YahooNewsItemDto[] };

export async function fetchYahooNews(
  yahooSymbol: string,
): Promise<{ items: YahooNewsItemDto[]; error: string | null }> {
  if (!yahooSymbol) {
    return { items: [], error: "Invalid symbol" };
  }
  const key = `news:${yahooSymbol}`;

  try {
    const data = await cachedFetchJson<NewsApiOk | NewsApiErr>(
      key,
      TTL.news,
      async () => {
        const res = await fetch(
          `/api/yahoo/news?symbol=${encodeURIComponent(yahooSymbol)}`,
        );
        return res.json() as Promise<NewsApiOk | NewsApiErr>;
      },
    );
    if (!data.ok) {
      return { items: [], error: data.error ?? "Data unavailable" };
    }
    return { items: data.items ?? [], error: null };
  } catch (e) {
    return {
      items: [],
      error: e instanceof Error ? e.message : "Data unavailable",
    };
  }
}
