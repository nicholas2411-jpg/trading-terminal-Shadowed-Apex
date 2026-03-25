export type TradeSide = "buy" | "sell";

export type MockTrade = {
  id: string;
  timestamp: number;
  price: number;
  size: number;
  side: TradeSide;
};

export const MAX_MOCK_TRADES = 100;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function hashTradeSeed(symbol: string, sequence: number): number {
  const s = `tape:${symbol.toUpperCase()}:${sequence}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function equityTick(lastPrice: number): number {
  const tickRaw = lastPrice * 0.0005;
  return Math.max(0.01, round2(tickRaw));
}

/**
 * One synthetic print: price near `lastPrice`, size 10–500, side vs reference last.
 */
export function createMockTrade(
  symbol: string,
  sequence: number,
  lastPrice: number,
): MockTrade {
  const h = hashTradeSeed(symbol, sequence);
  const rng = mulberry32(h);
  const tick = equityTick(lastPrice);
  const jitter = (rng() - 0.5) * 4 * tick;
  const price = round2(lastPrice + jitter);
  const size = 10 + Math.floor(rng() * 491);
  const side: TradeSide = price >= lastPrice ? "buy" : "sell";
  return {
    id: `${symbol}-${sequence}-${Date.now()}`,
    timestamp: Date.now(),
    price,
    size,
    side,
  };
}
