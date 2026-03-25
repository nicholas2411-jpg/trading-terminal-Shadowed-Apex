"use client";

import { useEffect, useMemo, useState } from "react";
import { normalizeSymbol } from "@/lib/symbol-normalization";
import { fetchYahooOhlc } from "@/lib/real-data/ohlc";
import type { ComparisonEntry } from "@/lib/stores/compare-store";
import type { MockCandle } from "@/lib/mock-ohlc";
import type { Timeframe } from "@/lib/mock-ohlc";

/**
 * Fetches OHLC for each comparison symbol (cached). Keys match {@link ComparisonEntry.symbol} uppercase.
 */
export function useYahooCompareOhlc(
  comparisons: ComparisonEntry[],
  timeframe: Timeframe,
) {
  const compKey = useMemo(
    () =>
      comparisons
        .map((c) => c.symbol.toUpperCase())
        .sort()
        .join(","),
    [comparisons],
  );

  const [bySymbol, setBySymbol] = useState<Record<string, MockCandle[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    const symbols = compKey ? compKey.split(",") : [];
    if (symbols.length === 0) {
      setBySymbol({});
      setErrors({});
      return;
    }

    void (async () => {
      const next: Record<string, MockCandle[]> = {};
      const err: Record<string, string> = {};
      await Promise.all(
        symbols.map(async (sym) => {
          const y = normalizeSymbol(sym);
          const r = await fetchYahooOhlc(y, timeframe);
          if (cancelled) return;
          next[sym] = r.candles;
          if (r.error) err[sym] = r.error;
        }),
      );
      if (cancelled) return;
      setBySymbol(next);
      setErrors(err);
    })();

    return () => {
      cancelled = true;
    };
  }, [compKey, timeframe]);

  return { bySymbol, errors };
}
