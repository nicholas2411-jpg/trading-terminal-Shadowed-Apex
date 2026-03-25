import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type PortfolioPosition = {
  id: string;
  symbol: string;
  quantity: number;
  avgPrice: number;
  createdAt: string;
};

type PortfolioState = {
  positions: PortfolioPosition[];
  addPosition: (symbol: string, quantity: number, avgPrice: number) => void;
  updatePosition: (
    id: string,
    partial: Partial<Pick<PortfolioPosition, "quantity" | "avgPrice">>,
  ) => void;
  removePosition: (id: string) => void;
  clearAll: () => void;
};

function normSymbol(s: string): string {
  return s.trim().toUpperCase();
}

export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set) => ({
      positions: [],

      addPosition: (rawSymbol, quantity, avgPrice) => {
        const symbol = normSymbol(rawSymbol);
        if (!symbol || !Number.isFinite(quantity) || quantity === 0) return;
        if (!Number.isFinite(avgPrice)) return;
        const pos: PortfolioPosition = {
          id: crypto.randomUUID(),
          symbol,
          quantity,
          avgPrice,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ positions: [...s.positions, pos] }));
      },

      updatePosition: (id, partial) => {
        set((s) => ({
          positions: s.positions.map((p) =>
            p.id === id ? { ...p, ...partial } : p,
          ),
        }));
      },

      removePosition: (id) => {
        set((s) => ({
          positions: s.positions.filter((p) => p.id !== id),
        }));
      },

      clearAll: () => {
        set({ positions: [] });
      },
    }),
    {
      name: "trading-terminal-portfolio",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
