"use client";

import { useMockOrderBook } from "@/lib/hooks/useMockOrderBook";
import { maxBookSize, type BookLevel } from "@/lib/mock-order-book";

function fmtPrice(n: number): string {
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function fmtSize(n: number): string {
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

function BookSide({
  title,
  levels,
  maxSize,
  accent,
  bestPrice,
}: {
  title: string;
  levels: BookLevel[];
  maxSize: number;
  accent: "bid" | "ask";
  bestPrice: number | null;
}) {
  const barFrom =
    accent === "bid"
      ? "rgba(62, 207, 142, 0.45)"
      : "rgba(224, 108, 117, 0.45)";
  const barTo =
    accent === "bid"
      ? "rgba(62, 207, 142, 0.08)"
      : "rgba(224, 108, 117, 0.08)";
  const bestRing =
    accent === "bid"
      ? "ring-1 ring-emerald-400/70"
      : "ring-1 ring-red-400/70";

  return (
    <div className="flex min-w-0 flex-col">
      <div className="border-b border-[var(--terminal-border)] px-2 py-1.5 text-center font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)]">
        {title}
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-x-2 px-2 py-1 font-mono text-[9px] uppercase tracking-wide text-[var(--terminal-muted)]">
        <span>Price</span>
        <span className="text-right">Size</span>
      </div>
      <ul className="flex flex-col">
        {levels.map((row, i) => {
          const pct = Math.min(100, (row.size / maxSize) * 100);
          const isBest =
            bestPrice !== null && i === 0 && row.price === bestPrice;
          return (
            <li
              key={`${row.price}-${i}`}
              className={`relative grid grid-cols-[1fr_auto] gap-x-2 border-b border-[var(--terminal-border)]/60 px-2 py-1 font-mono text-[11px] tabular-nums ${isBest ? bestRing : ""}`}
            >
              <span
                className="pointer-events-none absolute inset-y-0 left-0 opacity-90"
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${barFrom}, ${barTo})`,
                }}
                aria-hidden
              />
              <span className="relative z-[1] text-[var(--terminal-text)]">
                {fmtPrice(row.price)}
              </span>
              <span className="relative z-[1] text-right text-[var(--terminal-muted)]">
                {fmtSize(row.size)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type OrderBookPanelProps = {
  symbol: string;
  lastPrice: number;
  /** Mock DOM is defined for listed equities only in this MVP. */
  isEquity: boolean;
};

export function OrderBookPanel({
  symbol,
  lastPrice,
  isEquity,
}: OrderBookPanelProps) {
  const book = useMockOrderBook(symbol, lastPrice, isEquity);
  const maxSz = maxBookSize(book);

  return (
    <section
      className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)]"
      aria-label="Depth of market mock"
    >
      <div className="sticky top-0 z-10 border-b border-[var(--terminal-border)] bg-[var(--terminal-surface)] px-3 py-2">
        <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--terminal-text)]">
          Depth of Market (Mock Data)
        </h2>
        <p className="mt-0.5 font-mono text-[9px] text-[var(--terminal-muted)]">
          Illustrative book only — not executable.
        </p>
      </div>

      {!isEquity || book.bids.length === 0 ? (
        <p className="px-3 py-6 text-center font-mono text-[11px] text-[var(--terminal-muted)]">
          Mock DOM is available for equity symbols in this demo.
        </p>
      ) : (
        <div className="grid grid-cols-2 divide-x divide-[var(--terminal-border)]">
          <BookSide
            title="Bids"
            levels={book.bids}
            maxSize={maxSz}
            accent="bid"
            bestPrice={book.bestBid}
          />
          <BookSide
            title="Asks"
            levels={book.asks}
            maxSize={maxSz}
            accent="ask"
            bestPrice={book.bestAsk}
          />
        </div>
      )}
    </section>
  );
}
