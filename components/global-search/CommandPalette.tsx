"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { SearchPaletteIntent } from "./GlobalSearchProvider";
import { fetchYahooSearch } from "@/lib/real-data/search";
import { ASSET_TYPE_LABEL, searchMockAssets } from "@/lib/mock-assets";
import type { TickerHit } from "@/lib/ticker-hit";
import { tickerHitFromParts } from "@/lib/ticker-hit";
import { useWatchlistStore } from "@/lib/stores/watchlist-store";

type CommandPaletteProps = {
  onClose: () => void;
  intent: SearchPaletteIntent;
  excludeSymbols?: string[];
  onCompareSelect: (hit: TickerHit) => void;
  /** Full terminal registry for empty-query browse + Yahoo merge. */
  registryBrowseHits: TickerHit[];
};

const SEARCH_DEBOUNCE_MS = 280;
const MAX_RESULTS = 48;

function mergeRegistryAndYahoo(
  registryMatches: TickerHit[],
  yahooHits: TickerHit[],
  excludeSet: Set<string>,
  max: number,
): TickerHit[] {
  const out: TickerHit[] = [];
  const seen = new Set<string>();
  const push = (h: TickerHit) => {
    const u = h.symbol.toUpperCase();
    if (excludeSet.has(u) || seen.has(u)) return;
    seen.add(u);
    out.push(h);
  };
  for (const h of registryMatches) push(h);
  for (const h of yahooHits) push(h);
  return out.slice(0, max);
}

export function CommandPalette({
  onClose,
  intent,
  excludeSymbols = [],
  onCompareSelect,
  registryBrowseHits,
}: CommandPaletteProps) {
  const router = useRouter();
  const addSymbol = useWatchlistStore((s) => s.addSymbol);
  const setActiveSymbol = useWatchlistStore((s) => s.setActiveSymbol);

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [results, setResults] = useState<TickerHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const excludeSet = useMemo(
    () => new Set(excludeSymbols.map((s) => s.trim().toUpperCase()).filter(Boolean)),
    [excludeSymbols],
  );

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setSearching(false);
      setSearchError(null);
      const browse = registryBrowseHits.filter(
        (h) => !excludeSet.has(h.symbol.toUpperCase()),
      );
      setResults(browse.slice(0, MAX_RESULTS));
      return;
    }

    setSearching(true);
    setSearchError(null);
    const registryMatches = searchMockAssets(q).map((a) =>
      tickerHitFromParts(a.symbol, a.name, a.type),
    );

    const t = window.setTimeout(() => {
      void fetchYahooSearch(q).then((r) => {
        setSearching(false);
        if (r.error) {
          setSearchError(r.error);
          setResults(
            mergeRegistryAndYahoo(registryMatches, [], excludeSet, MAX_RESULTS),
          );
          return;
        }
        const yahooHits = r.hits.map((h) =>
          tickerHitFromParts(h.symbol, h.name, h.assetType),
        );
        setResults(
          mergeRegistryAndYahoo(
            registryMatches,
            yahooHits,
            excludeSet,
            MAX_RESULTS,
          ),
        );
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(t);
  }, [query, excludeSet, registryBrowseHits]);

  const activeIndex = Math.min(
    selectedIndex,
    Math.max(0, results.length - 1),
  );

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const goToAsset = useCallback(
    (hit: TickerHit) => {
      setActiveSymbol(hit.symbol);
      router.push(`/asset/${encodeURIComponent(hit.symbol)}`);
      onClose();
    },
    [router, setActiveSymbol, onClose],
  );

  const selectRow = useCallback(
    (hit: TickerHit) => {
      if (intent === "compare") {
        onCompareSelect(hit);
      } else {
        goToAsset(hit);
      }
    },
    [intent, onCompareSelect, goToAsset],
  );

  const handleAddWatchlist = useCallback(
    (e: React.MouseEvent, hit: TickerHit) => {
      e.stopPropagation();
      addSymbol(hit.symbol);
      setToast(`Added ${hit.symbol} to watchlist`);
    },
    [addSymbol],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (results.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => {
          const c = Math.min(i, Math.max(0, results.length - 1));
          return Math.min(c + 1, results.length - 1);
        });
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => {
          const c = Math.min(i, Math.max(0, results.length - 1));
          return Math.max(c - 1, 0);
        });
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        const idx = Math.min(
          selectedIndex,
          Math.max(0, results.length - 1),
        );
        const hit = results[idx];
        if (hit) selectRow(hit);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [results, selectedIndex, selectRow, onClose]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const dialogLabel =
    intent === "compare" ? "Compare with asset" : "Search assets";

  const qTrim = query.trim();
  const emptyMessage = qTrim
    ? searching
      ? "Searching…"
      : searchError
        ? `${searchError} — showing registry matches only.`
        : "No symbols matched."
    : intent === "compare"
      ? "Browse curated registry (excludes current chart symbols)."
      : "Browse curated registry below, or type to search Yahoo Finance.";

  const modal = (
    <div className="fixed inset-0 z-[200] flex items-start justify-center pt-[12vh] px-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/60 backdrop-blur-[1px]"
        aria-label="Close search"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={dialogLabel}
        className="relative z-[201] w-full max-w-lg overflow-hidden rounded-lg border border-[var(--terminal-border)] bg-[var(--terminal-surface)] shadow-xl"
      >
        {intent === "compare" ? (
          <p className="border-b border-[var(--terminal-border)] px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wide text-[var(--terminal-accent)]">
            Compare with…
          </p>
        ) : null}
        <div className="border-b border-[var(--terminal-border)] px-3 py-2">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={
              intent === "compare"
                ? "Search symbol or pick from registry…"
                : "Search Yahoo or browse registry…"
            }
            autoComplete="off"
            spellCheck={false}
            className="w-full bg-transparent py-2 font-mono text-sm text-[var(--terminal-text)] placeholder:text-[var(--terminal-muted)] focus:outline-none"
          />
        </div>

        <div
          ref={listRef}
          className="max-h-[min(50vh,320px)] overflow-y-auto py-1"
          role="listbox"
          aria-label="Search results"
        >
          {results.length === 0 ? (
            <p className="px-4 py-6 text-center font-mono text-xs text-[var(--terminal-muted)]">
              {emptyMessage}
            </p>
          ) : (
            results.map((hit, i) => {
              const active = i === activeIndex;
              return (
                <div
                  key={hit.id}
                  data-index={i}
                  role="option"
                  aria-selected={active}
                  className={`flex items-center gap-2 border-l-2 px-3 py-2.5 font-mono text-xs ${
                    active
                      ? "border-[var(--terminal-accent)] bg-[var(--terminal-surface-elevated)]"
                      : "border-transparent hover:bg-[var(--terminal-bg)]"
                  }`}
                  onMouseEnter={() => setSelectedIndex(i)}
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left"
                    onClick={() => selectRow(hit)}
                  >
                    <div className="font-semibold tracking-wide text-[var(--terminal-text)]">
                      {hit.symbol}
                    </div>
                    <div className="mt-0.5 truncate text-[var(--terminal-muted)]">
                      {hit.name}
                    </div>
                  </button>
                  <span className="shrink-0 rounded border border-[var(--terminal-border)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)]">
                    {ASSET_TYPE_LABEL[hit.type]}
                  </span>
                  {intent === "navigate" ? (
                    <button
                      type="button"
                      onClick={(e) => handleAddWatchlist(e, hit)}
                      className="shrink-0 rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-accent)] transition-colors hover:border-[var(--terminal-accent)]"
                    >
                      Add
                    </button>
                  ) : null}
                </div>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--terminal-border)] px-3 py-2 font-mono text-[10px] text-[var(--terminal-muted)]">
          <span>
            <kbd className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-1">
              ↑↓
            </kbd>{" "}
            navigate ·{" "}
            <kbd className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-1">
              ↵
            </kbd>{" "}
            {intent === "compare" ? "compare" : "open"} ·{" "}
            <kbd className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-1">
              esc
            </kbd>{" "}
            close
          </span>
          {toast ? (
            <span className="text-[var(--terminal-accent)]" role="status">
              {toast}
            </span>
          ) : (
            <span className="hidden sm:inline">⌘K / Ctrl+K</span>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modal, document.body);
}
