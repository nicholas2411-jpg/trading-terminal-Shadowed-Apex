import { cachedFetchJson, TTL } from "@/lib/real-data/cache";
import type { YahooSearchHitDto } from "@/lib/real-data/types";

type SearchApiOk = { ok: true; hits: YahooSearchHitDto[] };
type SearchApiErr = { ok: false; error?: string; hits: YahooSearchHitDto[] };

export async function fetchYahooSearch(
  query: string,
): Promise<{ hits: YahooSearchHitDto[]; error: string | null }> {
  const q = query.trim();
  if (!q) {
    return { hits: [], error: null };
  }
  const key = `search:${q.toUpperCase()}`;

  try {
    const data = await cachedFetchJson<SearchApiOk | SearchApiErr>(
      key,
      TTL.search,
      async () => {
        const res = await fetch(`/api/yahoo/search?q=${encodeURIComponent(q)}`);
        return res.json() as Promise<SearchApiOk | SearchApiErr>;
      },
    );
    if (!data.ok) {
      return { hits: [], error: data.error ?? "Search failed" };
    }
    return { hits: data.hits ?? [], error: null };
  } catch (e) {
    return {
      hits: [],
      error: e instanceof Error ? e.message : "Search failed",
    };
  }
}
