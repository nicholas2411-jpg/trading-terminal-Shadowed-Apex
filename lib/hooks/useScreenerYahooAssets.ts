"use client";

import { useEffect, useState } from "react";
import {
  quoteDtoDescription,
  quoteDtoToFundamentals,
} from "@/lib/real-data/mappers";
import { fetchYahooQuote } from "@/lib/real-data/quote";
import { MOCK_ASSETS, type MockAsset } from "@/lib/mock-assets";
import { normalizeSymbol } from "@/lib/symbol-normalization";

const CHUNK = 4;

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += limit) {
    const chunk = items.slice(i, i + limit);
    const part = await Promise.all(chunk.map(fn));
    out.push(...part);
  }
  return out;
}

export function useScreenerYahooAssets() {
  const [assets, setAssets] = useState<MockAsset[]>(MOCK_ASSETS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const merged = await mapWithConcurrency(MOCK_ASSETS, CHUNK, async (a) => {
          const y = normalizeSymbol(a.symbol);
          const { quote, error: qErr } = await fetchYahooQuote(y);
          if (quote) {
            return {
              ...a,
              name: quote.longName || quote.shortName || a.name,
              type: quote.assetType,
              fundamentals: quoteDtoToFundamentals(quote),
              description: quoteDtoDescription(quote),
            } satisfies MockAsset;
          }
          return {
            ...a,
            description: qErr
              ? `Data unavailable (${qErr}). Showing registry placeholder.`
              : a.description,
          };
        });
        if (!cancelled) {
          setAssets(merged);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Load failed");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { assets, loading, error };
}
