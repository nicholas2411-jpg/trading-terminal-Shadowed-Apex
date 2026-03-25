"use client";

import { useMockTrades } from "@/lib/hooks/useMockTrades";
import type { MockTrade } from "@/lib/mock-trades";

function fmtTime(ts: number): string {
  return new Date(ts).toLocaleTimeString(undefined, {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function fmtPrice(n: number): string {
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function priceTickClass(trade: MockTrade, prevPrice: number | undefined): string {
  if (prevPrice === undefined) return "text-[var(--terminal-text)]";
  if (trade.price > prevPrice) return "text-emerald-400";
  if (trade.price < prevPrice) return "text-red-400";
  return "text-[var(--terminal-muted)]";
}

type TradesTapePanelProps = {
  symbol: string;
  lastPrice: number;
  isEquity: boolean;
};

export function TradesTapePanel({
  symbol,
  lastPrice,
  isEquity,
}: TradesTapePanelProps) {
  const trades = useMockTrades(symbol, lastPrice, isEquity);

  return (
    <section
      className="mt-4 rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)]"
      aria-label="Time and sales mock"
    >
      <div className="sticky top-0 z-10 border-b border-[var(--terminal-border)] bg-[var(--terminal-surface)] px-3 py-2">
        <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--terminal-text)]">
          Time &amp; Sales (Mock Data)
        </h2>
        <p className="mt-0.5 font-mono text-[9px] text-[var(--terminal-muted)]">
          Synthetic prints — not a trade blotter.
        </p>
      </div>

      {!isEquity ? (
        <p className="px-3 py-4 text-center font-mono text-[11px] text-[var(--terminal-muted)]">
          Mock tape is available for equity symbols in this demo.
        </p>
      ) : (
        <div
          className="max-h-[min(40vh,320px)] overflow-y-auto overscroll-contain font-mono text-[11px]"
          role="list"
        >
          {trades.length === 0 ? (
            <p className="px-3 py-4 text-center text-[var(--terminal-muted)]">
              Waiting for mock prints…
            </p>
          ) : (
            <ul>
              {trades.map((t, i) => {
                const prevPx = trades[i + 1]?.price;
                return (
                  <li
                    key={t.id}
                    role="listitem"
                    className="grid grid-cols-[4.5rem_1fr_auto_auto] items-center gap-2 border-b border-[var(--terminal-border)]/50 px-2 py-0.5 tabular-nums last:border-b-0"
                  >
                    <span className="text-[var(--terminal-muted)]">
                      {fmtTime(t.timestamp)}
                    </span>
                    <span className={priceTickClass(t, prevPx)}>
                      {fmtPrice(t.price)}
                    </span>
                    <span className="text-right text-[var(--terminal-muted)]">
                      {t.size}
                    </span>
                    <span
                      className="w-4 text-center"
                      aria-label={t.side === "buy" ? "Buy" : "Sell"}
                      title={t.side === "buy" ? "Buy" : "Sell"}
                    >
                      <span
                        className={
                          t.side === "buy"
                            ? "text-emerald-400"
                            : "text-red-400"
                        }
                      >
                        ●
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
