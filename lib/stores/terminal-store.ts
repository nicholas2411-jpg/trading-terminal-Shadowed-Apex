import { create } from "zustand";

export type ConnectionStatus = "connecting" | "connected" | "disconnected";

type TerminalState = {
  connectionStatus: ConnectionStatus;
  lastPrice: number | null;
  setConnectionStatus: (status: ConnectionStatus) => void;
  setLastPrice: (price: number | null) => void;
};

export const useTerminalStore = create<TerminalState>((set) => ({
  connectionStatus: "disconnected",
  lastPrice: null,
  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
  setLastPrice: (lastPrice) => set({ lastPrice }),
}));
