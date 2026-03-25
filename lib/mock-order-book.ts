export type BookLevel = { price: number; size: number };

export type MockOrderBook = {
  bids: BookLevel[];
  asks: BookLevel[];
  bestBid: number | null;
  bestAsk: number | null;
};

const LEVELS = 10;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function hashSeed(symbol: string, level: number, side: "bid" | "ask"): number {
  const s = `${symbol.toUpperCase()}\0${level}\0${side}`;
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

/** Base size 100–5000 from symbol+level+side; jittered by lastPrice tick. */
function levelSize(
  symbol: string,
  level: number,
  side: "bid" | "ask",
  lastPrice: number,
): number {
  const h = hashSeed(symbol, level, side);
  const rng = mulberry32(h);
  const base = 100 + Math.floor(rng() * 4901);
  const salt =
    (Math.round(lastPrice * 10000) + level * 31) ^ (side === "ask" ? 0x9e3779b9 : 0);
  const rng2 = mulberry32((h ^ salt) >>> 0);
  const mult = 0.92 + rng2() * 0.16;
  return Math.max(100, Math.min(5000, Math.round(base * mult)));
}

/**
 * Mock L2 book for equities: ladder around `lastPrice`, deterministic sizes per symbol/level.
 */
export function buildMockOrderBook(
  symbol: string,
  lastPrice: number,
  options: { forEquities: boolean },
): MockOrderBook {
  if (
    !options.forEquities ||
    !Number.isFinite(lastPrice) ||
    lastPrice <= 0
  ) {
    return { bids: [], asks: [], bestBid: null, bestAsk: null };
  }

  const tickRaw = lastPrice * 0.0005;
  const tick = Math.max(0.01, round2(tickRaw));

  const bids: BookLevel[] = [];
  const asks: BookLevel[] = [];

  for (let n = 1; n <= LEVELS; n++) {
    bids.push({
      price: round2(lastPrice - n * tick),
      size: levelSize(symbol, n, "bid", lastPrice),
    });
    asks.push({
      price: round2(lastPrice + n * tick),
      size: levelSize(symbol, n, "ask", lastPrice),
    });
  }

  bids.sort((a, b) => b.price - a.price);
  asks.sort((a, b) => a.price - b.price);

  return {
    bids,
    asks,
    bestBid: bids[0]?.price ?? null,
    bestAsk: asks[0]?.price ?? null,
  };
}

export function maxBookSize(book: MockOrderBook): number {
  let m = 0;
  for (const x of book.bids) m = Math.max(m, x.size);
  for (const x of book.asks) m = Math.max(m, x.size);
  return m || 1;
}
