import { useTerminalStore } from "@/lib/stores/terminal-store";

export type StubTradeMessage = {
  type: "trade";
  price: number;
  ts: number;
};

type MessageHandler = (message: StubTradeMessage) => void;

const handlers = new Set<MessageHandler>();

let connectTimer: ReturnType<typeof setTimeout> | null = null;
let priceInterval: ReturnType<typeof setInterval> | null = null;

const BASE_PRICE = 43_250.5;
const TICK_MS = 2_500;

function emit(message: StubTradeMessage) {
  handlers.forEach((handler) => handler(message));
}

/**
 * Register a handler for stub stream messages. Returns an unsubscribe function.
 */
export function onMessage(handler: MessageHandler): () => void {
  handlers.add(handler);
  return () => {
    handlers.delete(handler);
  };
}

function clearTimers() {
  if (connectTimer !== null) {
    clearTimeout(connectTimer);
    connectTimer = null;
  }
  if (priceInterval !== null) {
    clearInterval(priceInterval);
    priceInterval = null;
  }
}

/**
 * Stub Binance client: simulates connecting → connected, then fake ticks.
 * Replace with a real WebSocket in a later chunk.
 */
export function connect(): void {
  disconnect();
  const { setConnectionStatus } = useTerminalStore.getState();
  setConnectionStatus("connecting");

  connectTimer = setTimeout(() => {
    connectTimer = null;
    setConnectionStatus("connected");

    const tick = () => {
      const { lastPrice, setLastPrice } = useTerminalStore.getState();
      const previous = lastPrice ?? BASE_PRICE;
      const delta = (Math.random() - 0.5) * 120;
      const next = Math.round((previous + delta) * 100) / 100;
      setLastPrice(next);
      emit({ type: "trade", price: next, ts: Date.now() });
    };

    tick();
    priceInterval = setInterval(tick, TICK_MS);
  }, 1000);
}

export function disconnect(): void {
  clearTimers();
  const { setConnectionStatus, setLastPrice } = useTerminalStore.getState();
  setConnectionStatus("disconnected");
  setLastPrice(null);
}
