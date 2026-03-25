"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useGlobalSearch } from "@/components/global-search/GlobalSearchProvider";
import { fetchYahooSearch } from "@/lib/real-data/search";
import { searchMockAssets } from "@/lib/mock-assets";
import type { TickerHit } from "@/lib/ticker-hit";
import { tickerHitFromParts } from "@/lib/ticker-hit";
import {
  EMPTY_COMPARISONS,
  type ComparisonEntry,
  useCompareStore,
} from "@/lib/stores/compare-store";

const MAX = 5;
const DEBOUNCE_MS = 280;

type CompareControlsProps = {
  primarySymbol: string;
};

export function CompareControls({ primarySymbol }: CompareControlsProps) {
  const { openSearchForCompare } = useGlobalSearch();
  const sym = primarySymbol.trim().toUpperCase();

  const comparisons = useCompareStore(
    (s) => s.comparisonsByPrimary[sym] ?? EMPTY_COMPARISONS,
  );
  const addComparison = useCompareStore((s) => s.addComparison);
  const removeComp = useCompareStore((s) => s.removeComparison);
  const clearAll = useCompareStore((s) => s.clearComparisons);

  const [draft, setDraft] = useState("");
  const [openSuggest, setOpenSuggest] = useState(false);
  const [suggestions, setSuggestions] = useState<TickerHit[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void useCompareStore.persist.rehydrate();
  }, []);

  const excluded = useMemo(
    () => new Set([sym, ...comparisons.map((c) => c.symbol.toUpperCase())]),
    [sym, comparisons],
  );

  useEffect(() => {
    const q = draft.trim();
    if (!q) {
      setSuggestions([]);
      return;
    }
    const t = window.setTimeout(() => {
      const local = searchMockAssets(q)
        .map((a) => tickerHitFromParts(a.symbol, a.name, a.type))
        .filter((h) => !excluded.has(h.symbol));
      void fetchYahooSearch(q).then((r) => {
        const seen = new Set(local.map((h) => h.symbol.toUpperCase()));
        const merged: TickerHit[] = [...local];
        if (!r.error) {
          for (const h of r.hits) {
            const hit = tickerHitFromParts(h.symbol, h.name, h.assetType);
            const u = hit.symbol.toUpperCase();
            if (excluded.has(u) || seen.has(u)) continue;
            seen.add(u);
            merged.push(hit);
          }
        }
        setSuggestions(merged.slice(0, 8));
      });
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [draft, excluded]);

  const tryAdd = useCallback(
    (hit: TickerHit) => {
      const u = hit.symbol.toUpperCase();
      if (excluded.has(u)) return;
      if (comparisons.length >= MAX) return;
      addComparison(sym, u);
      setDraft("");
      setOpenSuggest(false);
    },
    [addComparison, comparisons.length, excluded, sym],
  );

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpenSuggest(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const openPicker = useCallback(() => {
    openSearchForCompare({
      excludeSymbols: [sym, ...comparisons.map((c) => c.symbol)],
      onSelect: (hit) => tryAdd(hit),
    });
  }, [comparisons, openSearchForCompare, sym, tryAdd]);

  return (
    <div ref={wrapRef} className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-md">
      <div className="relative">
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex min-w-[160px] flex-1 flex-col gap-1 font-mono text-[10px] uppercase tracking-wide text-[var(--terminal-muted)]">
            Add compare
            <input
              type="search"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setOpenSuggest(true);
              }}
              onFocus={() => setOpenSuggest(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && suggestions[0]) {
                  e.preventDefault();
                  tryAdd(suggestions[0]);
                }
              }}
              placeholder="Search symbol or ETF…"
              disabled={comparisons.length >= MAX}
              className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2 py-1 font-mono text-[11px] text-[var(--terminal-text)] disabled:opacity-50"
              autoComplete="off"
            />
          </label>
          <button
            type="button"
            onClick={openPicker}
            disabled={comparisons.length >= MAX}
            className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)] transition-colors hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)] disabled:opacity-50"
          >
            Browse…
          </button>
        </div>

        {openSuggest && draft.trim() && suggestions.length > 0 ? (
          <ul
            className="absolute left-0 top-full z-50 mt-1 max-h-48 w-[min(100%,280px)] overflow-y-auto rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] py-1 shadow-lg"
            role="listbox"
          >
          {suggestions.map((hit) => (
            <li key={hit.id}>
              <button
                type="button"
                role="option"
                aria-selected={false}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left font-mono text-[11px] hover:bg-[var(--terminal-bg)]"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => tryAdd(hit)}
              >
                <span className="font-semibold text-[var(--terminal-text)]">
                  {hit.symbol}
                </span>
                <span className="truncate text-[var(--terminal-muted)]">
                  {hit.name}
                </span>
              </button>
            </li>
          ))}
          </ul>
        ) : null}
      </div>

      {comparisons.length > 0 ? (
        <ul className="flex flex-col gap-1 rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] p-2">
          {comparisons.map((c: ComparisonEntry) => (
            <li
              key={c.symbol}
              className="flex items-center justify-between gap-2 font-mono text-[11px]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: c.color }}
                  aria-hidden
                />
                <span className="font-semibold text-[var(--terminal-text)]">
                  {c.symbol}
                </span>
              </span>
              <button
                type="button"
                onClick={() => removeComp(sym, c.symbol)}
                className="shrink-0 rounded border border-[var(--terminal-border)] px-1.5 py-0.5 text-[var(--terminal-muted)] transition-colors hover:border-red-400/60 hover:text-red-300"
                aria-label={`Remove ${c.symbol} from compare`}
              >
                ×
              </button>
            </li>
          ))}
          <li className="pt-1">
            <button
              type="button"
              onClick={() => clearAll(sym)}
              className="font-mono text-[10px] uppercase tracking-wide text-[var(--terminal-muted)] underline decoration-[var(--terminal-border)] underline-offset-2 hover:text-[var(--terminal-accent)]"
            >
              Clear all comparisons
            </button>
          </li>
        </ul>
      ) : null}

      {comparisons.length >= MAX ? (
        <p className="font-mono text-[10px] text-[var(--terminal-muted)]">
          Maximum {MAX} comparison symbols.
        </p>
      ) : null}
    </div>
  );
}
