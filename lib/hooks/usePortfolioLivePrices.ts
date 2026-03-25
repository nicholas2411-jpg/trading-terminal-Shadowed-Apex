"use client";

import { useEffect, useMemo, useState } from "react";
import { getMockSeedCloseForSymbol } from "@/lib/mock-price-seed";

/**
 * Independent mock random-walk prices per symbol (same step logic as {@link useMockLivePrice}).
 */
export function usePortfolioLivePrices(symbols: string[]) {
  const key = useMemo(
    () =>
      [...new Set(symbols.map((s) => s.trim().toUpperCase()))]
        .filter(Boolean)
        .sort()
        .join("|"),
    [symbols],
  );

  const seeds = useMemo(() => {
    const syms = key ? key.split("|") : [];
    const o: Record<string, number> = {};
    for (const s of syms) {
      o[s] = getMockSeedCloseForSymbol(s);
    }
    return o;
  }, [key]);

  const [prices, setPrices] = useState<Record<string, number>>({});

  useEffect(() => {
    const syms = key ? key.split("|") : [];
    const initial: Record<string, number> = {};
    for (const s of syms) {
      initial[s] = seeds[s] ?? 0;
    }
    const t = window.setTimeout(() => setPrices(initial), 0);
    return () => window.clearTimeout(t);
  }, [key, seeds]);

  useEffect(() => {
    const syms = key ? key.split("|") : [];
    if (syms.length === 0) return;
    const id = window.setInterval(() => {
      setPrices((prev) => {
        const next = { ...prev };
        for (const s of syms) {
          const seed = seeds[s] ?? 0;
          if (!Number.isFinite(seed) || seed === 0) continue;
          const p = next[s];
          if (p === undefined || !Number.isFinite(p)) continue;
          const delta = (Math.random() - 0.5) * (Math.abs(p) * 0.006 + 0.35);
          next[s] = Math.round((p + delta) * 100) / 100;
        }
        return next;
      });
    }, 2000);
    return () => window.clearInterval(id);
  }, [key, seeds]);

  return prices;
}
