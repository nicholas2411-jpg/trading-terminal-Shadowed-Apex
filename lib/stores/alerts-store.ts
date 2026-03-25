import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type AlertType = "above" | "below" | "pctUp" | "pctDown";

export type PriceAlert = {
  id: string;
  symbol: string;
  type: AlertType;
  /** Raw input: price level for above/below, or percent for pct types. */
  value: number;
  /** Crossing level (fixed at creation). */
  thresholdPrice: number;
  /** Snapshot price when pct alert was created; null for above/below. */
  baselinePrice: number | null;
  createdAt: string;
  active: boolean;
  triggeredAt: string | null;
};

export type AddAlertInput = {
  symbol: string;
  type: AlertType;
  value: number;
  currentPrice: number;
};

function normSymbol(s: string): string {
  return s.trim().toUpperCase();
}

function buildThreshold(
  type: AlertType,
  value: number,
  currentPrice: number,
): { thresholdPrice: number; baselinePrice: number | null } {
  if (type === "above" || type === "below") {
    return { thresholdPrice: value, baselinePrice: null };
  }
  if (type === "pctUp") {
    return {
      baselinePrice: currentPrice,
      thresholdPrice: currentPrice * (1 + value / 100),
    };
  }
  return {
    baselinePrice: currentPrice,
    thresholdPrice: currentPrice * (1 - value / 100),
  };
}

type AlertsState = {
  alerts: PriceAlert[];
  addAlert: (input: AddAlertInput) => void;
  removeAlert: (id: string) => void;
  markTriggered: (id: string) => void;
};

export const useAlertsStore = create<AlertsState>()(
  persist(
    (set) => ({
      alerts: [],

      addAlert: (input) => {
        const symbol = normSymbol(input.symbol);
        const { thresholdPrice, baselinePrice } = buildThreshold(
          input.type,
          input.value,
          input.currentPrice,
        );
        const alert: PriceAlert = {
          id: crypto.randomUUID(),
          symbol,
          type: input.type,
          value: input.value,
          thresholdPrice,
          baselinePrice,
          createdAt: new Date().toISOString(),
          active: true,
          triggeredAt: null,
        };
        set((s) => ({ alerts: [...s.alerts, alert] }));
      },

      removeAlert: (id) => {
        set((s) => ({ alerts: s.alerts.filter((a) => a.id !== id) }));
      },

      markTriggered: (id) => {
        const ts = new Date().toISOString();
        set((s) => ({
          alerts: s.alerts.map((a) =>
            a.id === id
              ? { ...a, active: false, triggeredAt: ts }
              : a,
          ),
        }));
      },
    }),
    {
      name: "trading-terminal-alerts",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
