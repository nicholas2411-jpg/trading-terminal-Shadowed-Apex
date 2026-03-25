import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type DrawingType = "trendline" | "hline" | "zone";

/** Stored as UTCTimestamp seconds (number) for JSON persistence. */
export type DrawingPoint = {
  time: number;
  price: number;
};

export type ChartDrawing = {
  id: string;
  symbol: string;
  type: DrawingType;
  points: DrawingPoint[];
  color: string;
  createdAt: string;
};

export const DEFAULT_DRAWING_COLORS: Record<DrawingType, string> = {
  trendline: "#e5a93d",
  hline: "#56d4f8",
  zone: "#a855f7",
};

type DrawingsState = {
  drawings: ChartDrawing[];
  addDrawing: (input: {
    symbol: string;
    type: DrawingType;
    points: DrawingPoint[];
    color?: string;
  }) => string;
  updateDrawing: (id: string, points: DrawingPoint[]) => void;
  removeDrawing: (id: string) => void;
};

function normSymbol(s: string): string {
  return s.trim().toUpperCase();
}

export const useDrawingsStore = create<DrawingsState>()(
  persist(
    (set) => ({
      drawings: [],

      addDrawing: (input) => {
        const id = crypto.randomUUID();
        const symbol = normSymbol(input.symbol);
        const color =
          input.color ?? DEFAULT_DRAWING_COLORS[input.type];
        const drawing: ChartDrawing = {
          id,
          symbol,
          type: input.type,
          points: input.points.map((p) => ({
            time: p.time,
            price: p.price,
          })),
          color,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ drawings: [...s.drawings, drawing] }));
        return id;
      },

      updateDrawing: (id, points) => {
        set((s) => ({
          drawings: s.drawings.map((d) =>
            d.id === id
              ? {
                  ...d,
                  points: points.map((p) => ({
                    time: p.time,
                    price: p.price,
                  })),
                }
              : d,
          ),
        }));
      },

      removeDrawing: (id) => {
        set((s) => ({
          drawings: s.drawings.filter((d) => d.id !== id),
        }));
      },
    }),
    {
      name: "trading-terminal-drawings",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
