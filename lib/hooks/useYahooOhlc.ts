"use client";

import { useEffect, useState } from "react";
import { fetchYahooOhlc } from "@/lib/real-data/ohlc";
import type { MockCandle } from "@/lib/mock-ohlc";
import type { Timeframe } from "@/lib/mock-ohlc";

export function useYahooOhlc(yahooSymbol: string, timeframe: Timeframe) {
  const [ohlc, setOhlc] = useState<MockCandle[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    void fetchYahooOhlc(yahooSymbol, timeframe).then((r) => {
      if (cancelled) return;
      setOhlc(r.candles);
      setError(r.error);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [yahooSymbol, timeframe]);

  return { ohlc, error, loading };
}
