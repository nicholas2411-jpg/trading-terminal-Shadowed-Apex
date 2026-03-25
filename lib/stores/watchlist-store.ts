import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type WatchlistState = {
  symbols: string[];
  activeSymbol: string | null;
  addSymbol: (raw: string) => void;
  removeSymbol: (symbol: string) => void;
  setActiveSymbol: (symbol: string | null) => void;
};

function normalize(raw: string): string | null {
  const s = raw.trim().toUpperCase();
  if (!s) return null;
  return s;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      symbols: [],
      activeSymbol: null,

      addSymbol: (raw) => {
        const symbol = normalize(raw);
        if (!symbol) return;
        const { symbols } = get();
        if (symbols.includes(symbol)) return;
        set({ symbols: [...symbols, symbol] });
      },

      removeSymbol: (symbol) => {
        const upper = normalize(symbol);
        if (!upper) return;
        const { symbols, activeSymbol } = get();
        const next = symbols.filter((s) => s !== upper);
        set({
          symbols: next,
          activeSymbol: activeSymbol === upper ? null : activeSymbol,
        });
      },

      setActiveSymbol: (symbol) => {
        if (symbol === null) {
          set({ activeSymbol: null });
          return;
        }
        const upper = normalize(symbol);
        if (!upper) return;
        set({ activeSymbol: upper });
      },
    }),
    {
      name: "trading-terminal-watchlist",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
