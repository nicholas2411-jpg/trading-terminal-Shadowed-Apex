"use client";

import { useEffect, useRef, useState } from "react";
import {
  createMockTrade,
  MAX_MOCK_TRADES,
  type MockTrade,
} from "@/lib/mock-trades";

/**
 * Appends a mock print every ~1.5s (within 1–2s spec). Newest first, cap {@link MAX_MOCK_TRADES}.
 * Uses seeded RNG per symbol + monotonic sequence so per-print offsets are stable across reloads.
 */
export function useMockTrades(
  symbol: string,
  lastPrice: number,
  enabled: boolean,
): MockTrade[] {
  const [trades, setTrades] = useState<MockTrade[]>([]);
  const seqRef = useRef(0);
  const lastPriceRef = useRef(lastPrice);

  useEffect(() => {
    lastPriceRef.current = lastPrice;
  }, [lastPrice]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setTrades([]);
      seqRef.current = 0;
    }, 0);
    return () => window.clearTimeout(t);
  }, [symbol, enabled]);

  useEffect(() => {
    if (!enabled) return;

    const sym = symbol.trim().toUpperCase();
    const id = window.setInterval(() => {
      const lp = lastPriceRef.current;
      if (!Number.isFinite(lp) || lp <= 0) return;
      const seq = seqRef.current;
      seqRef.current += 1;
      const print = createMockTrade(sym, seq, lp);
      setTrades((prev) => [print, ...prev].slice(0, MAX_MOCK_TRADES));
    }, 1500);

    return () => window.clearInterval(id);
  }, [symbol, enabled]);

  return trades;
}
