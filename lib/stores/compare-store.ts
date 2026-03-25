import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const COMPARE_COLOR_PALETTE = [
  "#56d4f8",
  "#f5a623",
  "#a855f7",
  "#2dd4bf",
  "#fb7185",
] as const;

export type ComparisonEntry = {
  symbol: string;
  color: string;
};

export const EMPTY_COMPARISONS: ComparisonEntry[] = [];

const MAX_COMPARISONS = 5;

function norm(s: string): string {
  return s.trim().toUpperCase();
}

type CompareState = {
  comparisonsByPrimary: Record<string, ComparisonEntry[]>;
  addComparison: (primarySymbol: string, compareSymbol: string) => void;
  removeComparison: (primarySymbol: string, compareSymbol: string) => void;
  clearComparisons: (primarySymbol: string) => void;
};

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      comparisonsByPrimary: {},

      addComparison: (primarySymbol, compareSymbol) => {
        const p = norm(primarySymbol);
        const c = norm(compareSymbol);
        if (!p || !c || p === c) return;
        const { comparisonsByPrimary } = get();
        const list = [...(comparisonsByPrimary[p] ?? [])];
        if (list.some((x) => x.symbol === c)) return;
        if (list.length >= MAX_COMPARISONS) return;
        const color =
          COMPARE_COLOR_PALETTE[list.length % COMPARE_COLOR_PALETTE.length];
        set({
          comparisonsByPrimary: {
            ...comparisonsByPrimary,
            [p]: [...list, { symbol: c, color }],
          },
        });
      },

      removeComparison: (primarySymbol, compareSymbol) => {
        const p = norm(primarySymbol);
        const c = norm(compareSymbol);
        if (!p || !c) return;
        const { comparisonsByPrimary } = get();
        const list = comparisonsByPrimary[p];
        if (!list) return;
        const next = list.filter((x) => x.symbol !== c);
        const rest = { ...comparisonsByPrimary };
        if (next.length === 0) delete rest[p];
        else rest[p] = next;
        set({ comparisonsByPrimary: rest });
      },

      clearComparisons: (primarySymbol) => {
        const p = norm(primarySymbol);
        if (!p) return;
        const { comparisonsByPrimary } = get();
        if (!(p in comparisonsByPrimary)) return;
        const rest = { ...comparisonsByPrimary };
        delete rest[p];
        set({ comparisonsByPrimary: rest });
      },
    }),
    {
      name: "trading-terminal-compare",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
