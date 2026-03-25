"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchYahooQuotes } from "@/lib/real-data/quotes";
import type { YahooCompactQuoteDto } from "@/lib/real-data/types";

const POLL_MS = 60_000;

/**
 * Polls Yahoo v7 quote for delayed last / previous close. Keys are uppercase symbols as stored in the app.
 */
export function useYahooSpotQuotes(symbols: string[]) {
  const key = useMemo(
    () =>
      [...new Set(symbols.map((s) => s.trim().toUpperCase()).filter(Boolean))]
        .sort()
        .join("|"),
    [symbols],
  );

  const [bySymbol, setBySymbol] = useState<Record<string, YahooCompactQuoteDto>>(
    {},
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const list = key ? key.split("|") : [];
    if (list.length === 0) {
      setBySymbol({});
      setError(null);
      return;
    }

    let cancelled = false;

    const tick = () => {
      void fetchYahooQuotes(list).then((r) => {
        if (cancelled) return;
        setBySymbol(r.bySymbol);
        setError(r.error);
      });
    };

    tick();
    const id = window.setInterval(tick, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [key]);

  return { bySymbol, error };
}
