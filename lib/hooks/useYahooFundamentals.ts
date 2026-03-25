"use client";

import { useEffect, useState } from "react";
import { fetchYahooQuote } from "@/lib/real-data/quote";
import type { YahooQuoteDto } from "@/lib/real-data/types";

export function useYahooFundamentals(yahooSymbol: string) {
  const [quote, setQuote] = useState<YahooQuoteDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchYahooQuote(yahooSymbol).then((r) => {
      if (cancelled) return;
      setQuote(r.quote);
      setError(r.error);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [yahooSymbol]);

  return { quote, error, loading };
}
