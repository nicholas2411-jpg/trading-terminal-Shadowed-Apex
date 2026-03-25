"use client";

import { useEffect, useState } from "react";
import { fetchYahooNews } from "@/lib/real-data/news";
import type { YahooNewsItemDto } from "@/lib/real-data/types";

export function useYahooNews(yahooSymbol: string) {
  const [items, setItems] = useState<YahooNewsItemDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchYahooNews(yahooSymbol).then((r) => {
      if (cancelled) return;
      setItems(r.items);
      setError(r.error);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [yahooSymbol]);

  return { items, error, loading };
}
