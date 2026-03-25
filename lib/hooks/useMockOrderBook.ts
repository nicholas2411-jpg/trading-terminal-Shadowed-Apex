"use client";

import { useMemo } from "react";
import {
  buildMockOrderBook,
  type MockOrderBook,
} from "@/lib/mock-order-book";

/**
 * Mock depth ladder around the chart’s live last price. Recomputes when `lastPrice` ticks.
 * Equities only; pass `isEquity: false` for empty book.
 */
export function useMockOrderBook(
  symbol: string,
  lastPrice: number,
  isEquity: boolean,
): MockOrderBook {
  return useMemo(
    () =>
      buildMockOrderBook(symbol.trim(), lastPrice, {
        forEquities: isEquity,
      }),
    [symbol, lastPrice, isEquity],
  );
}
