/**
 * Map user-facing / URL tickers to Yahoo Finance symbols.
 * Prefer explicit exchange suffixes (.AX, .L, .HK, .T, …); bare symbols default to US listings.
 */

import { getGlobalBareSymbolMap } from "@/lib/registry/global-tickers";

const KNOWN_CRYPTO = new Map<string, string>([
  ["BTC", "BTC-USD"],
  ["ETH", "ETH-USD"],
  ["SOL", "SOL-USD"],
  ["XRP", "XRP-USD"],
]);

/** Six-letter FX pairs like EURUSD → EURUSD=X */
const FX_PAIR = /^[A-Z]{6}$/;

export function normalizeSymbol(raw: string): string {
  const s0 = raw.trim().toUpperCase();
  if (!s0) return "";
  const s = s0.replace(/\s+/g, "");
  if (s.includes("=")) return s;
  if (/-USD$/.test(s) || /-USDT$/.test(s)) return s;

  const crypto = KNOWN_CRYPTO.get(s);
  if (crypto) return crypto;

  if (s === "EUR/USD" || s === "EUR-USD") return "EURUSD=X";
  if (FX_PAIR.test(s)) return `${s}=X`;

  if (s === "GC" || s === "GOLD") return "GC=F";

  if (/\.(AX|L|HK|T|TO|SA|PA|DE|SW|MI|AS|ST|BR|MX|SI|KS|TW|NS|BO|VI|CN|F|O)$/.test(s)) {
    return s;
  }

  const globalBare = getGlobalBareSymbolMap()[s];
  if (globalBare) return globalBare;

  return s;
}
