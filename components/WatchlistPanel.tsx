"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getAssetBySymbol } from "@/lib/mock-assets";
import { useWatchlistStore } from "@/lib/stores/watchlist-store";

const PLACEHOLDER_PRICE = "—";

export function WatchlistPanel() {
  const router = useRouter();
  const symbols = useWatchlistStore((s) => s.symbols);
  const activeSymbol = useWatchlistStore((s) => s.activeSymbol);
  const addSymbol = useWatchlistStore((s) => s.addSymbol);
  const removeSymbol = useWatchlistStore((s) => s.removeSymbol);
  const setActiveSymbol = useWatchlistStore((s) => s.setActiveSymbol);

  const [draft, setDraft] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  useEffect(() => {
    void useWatchlistStore.persist.rehydrate();
  }, []);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const asset = getAssetBySymbol(draft);
    if (!asset) {
      setAddError("Symbol not in mock registry.");
      return;
    }
    setAddError(null);
    addSymbol(asset.symbol);
    setDraft("");
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col font-mono text-[11px] text-[var(--terminal-muted)]">
      <p className="mb-2 shrink-0 font-semibold uppercase tracking-wider text-[var(--terminal-text)]">
        Watchlist
      </p>

      <form onSubmit={handleAdd} className="mb-3 flex shrink-0 gap-1.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (addError) setAddError(null);
          }}
          placeholder="SYMBOL"
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2 py-1.5 text-[var(--terminal-text)] placeholder:text-[var(--terminal-muted)] focus:border-[var(--terminal-accent)] focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface-elevated)] px-2 py-1.5 font-semibold text-[var(--terminal-text)] transition-colors hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]"
        >
          Add
        </button>
      </form>
      {addError ? (
        <p className="mb-2 shrink-0 text-[11px] leading-snug text-red-400/90" role="alert">
          {addError}
        </p>
      ) : null}

      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
        {symbols.length === 0 ? (
          <li className="leading-relaxed text-[var(--terminal-muted)]">
            No symbols. Add a ticker above.
          </li>
        ) : (
          symbols.map((symbol) => {
            const isActive = activeSymbol === symbol;
            return (
              <li key={symbol}>
                <div
                  className={`flex items-center gap-1 rounded border px-2 py-1.5 transition-colors ${
                    isActive
                      ? "border-[var(--terminal-accent)] bg-[var(--terminal-surface-elevated)] text-[var(--terminal-text)]"
                      : "border-transparent bg-[var(--terminal-bg)] hover:border-[var(--terminal-border)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSymbol(symbol);
                      router.push(`/asset/${encodeURIComponent(symbol)}`);
                    }}
                    className="min-w-0 flex-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]"
                  >
                    <span className="font-semibold tracking-wide">{symbol}</span>
                    <span className="ml-2 tabular-nums text-[var(--terminal-muted)]">
                      {PLACEHOLDER_PRICE}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSymbol(symbol);
                    }}
                    className="shrink-0 rounded px-1.5 py-0.5 text-[var(--terminal-muted)] transition-colors hover:bg-[var(--terminal-border)] hover:text-[var(--terminal-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]"
                    aria-label={`Remove ${symbol}`}
                  >
                    ×
                  </button>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
