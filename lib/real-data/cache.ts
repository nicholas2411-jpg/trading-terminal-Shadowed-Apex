const mem = new Map<string, { expires: number; value: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

const LS_PREFIX = "tt-rd:";

function lsKey(key: string): string {
  return `${LS_PREFIX}${key}`;
}

function readLs<T>(key: string, ttlMs: number): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(lsKey(key));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { t: number; v: T };
    if (!parsed || typeof parsed.t !== "number") return null;
    if (Date.now() - parsed.t > ttlMs) {
      window.localStorage.removeItem(lsKey(key));
      return null;
    }
    return parsed.v;
  } catch {
    return null;
  }
}

function writeLs<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      lsKey(key),
      JSON.stringify({ t: Date.now(), v: value }),
    );
  } catch {
    /* quota / private mode */
  }
}

/**
 * In-memory + localStorage cache with TTL. Coalesces concurrent requests per key.
 */
export async function cachedFetchJson<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>,
): Promise<T> {
  const now = Date.now();
  const m = mem.get(key);
  if (m && m.expires > now) {
    return m.value as T;
  }

  const fromLs = readLs<T>(key, ttlMs);
  if (fromLs !== null) {
    mem.set(key, { expires: now + Math.min(ttlMs, 60_000), value: fromLs });
    return fromLs;
  }

  const pending = inflight.get(key);
  if (pending) {
    return pending as Promise<T>;
  }

  const p = (async () => {
    try {
      const value = await fetcher();
      mem.set(key, { expires: now + ttlMs, value });
      writeLs(key, value);
      return value;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, p);
  return p as Promise<T>;
}

export const TTL = {
  ohlc: 5 * 60 * 1000,
  fundamentals: 12 * 60 * 60 * 1000,
  search: 60 * 60 * 1000,
  news: 60 * 60 * 1000,
  /** Short TTL for batched last prices (heatmap / portfolio). */
  quotes: 60 * 1000,
} as const;
