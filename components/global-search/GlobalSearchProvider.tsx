"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CommandPalette } from "@/components/global-search/CommandPalette";
import { MOCK_ASSETS } from "@/lib/mock-assets";
import type { TickerHit } from "@/lib/ticker-hit";
import { tickerHitFromParts } from "@/lib/ticker-hit";

export type SearchPaletteIntent = "navigate" | "compare";

export type OpenSearchForCompareOptions = {
  onSelect: (hit: TickerHit) => void;
  /** Primary symbol plus any tickers already on the chart (case-insensitive). */
  excludeSymbols: string[];
};

type GlobalSearchContextValue = {
  open: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;
  openSearchForCompare: (options: OpenSearchForCompareOptions) => void;
};

const GlobalSearchContext = createContext<GlobalSearchContextValue | null>(null);

export function useGlobalSearch(): GlobalSearchContextValue {
  const ctx = useContext(GlobalSearchContext);
  if (!ctx) {
    throw new Error("useGlobalSearch must be used within GlobalSearchProvider");
  }
  return ctx;
}

type GlobalSearchProviderProps = {
  children: ReactNode;
};

export function GlobalSearchProvider({ children }: GlobalSearchProviderProps) {
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState<SearchPaletteIntent>("navigate");
  const [compareExcludeSymbols, setCompareExcludeSymbols] = useState<string[]>(
    [],
  );
  const compareSelectRef = useRef<((hit: TickerHit) => void) | null>(null);
  const openRef = useRef(false);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const resetAuxiliary = useCallback(() => {
    compareSelectRef.current = null;
    setCompareExcludeSymbols([]);
    setIntent("navigate");
  }, []);

  const closeSearch = useCallback(() => {
    resetAuxiliary();
    setOpen(false);
  }, [resetAuxiliary]);

  const openSearch = useCallback(() => {
    resetAuxiliary();
    setOpen(true);
  }, [resetAuxiliary]);

  const openSearchForCompare = useCallback((options: OpenSearchForCompareOptions) => {
    compareSelectRef.current = options.onSelect;
    setCompareExcludeSymbols(
      options.excludeSymbols
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean),
    );
    setIntent("compare");
    setOpen(true);
  }, []);

  const toggleSearch = useCallback(() => {
    if (openRef.current) {
      setOpen(false);
      queueMicrotask(resetAuxiliary);
    } else {
      resetAuxiliary();
      setOpen(true);
    }
  }, [resetAuxiliary]);

  const handleCompareSelect = useCallback(
    (hit: TickerHit) => {
      compareSelectRef.current?.(hit);
      closeSearch();
    },
    [closeSearch],
  );

  /** Curated registry (multi-exchange stocks + extras) for palette browse / Yahoo fallback. */
  const registryBrowseHits = useMemo(
    () =>
      MOCK_ASSETS.map((a) =>
        tickerHitFromParts(a.symbol, a.name, a.type),
      ),
    [],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSearch]);

  const value = useMemo(
    () => ({
      open,
      openSearch,
      closeSearch,
      toggleSearch,
      openSearchForCompare,
    }),
    [open, openSearch, closeSearch, toggleSearch, openSearchForCompare],
  );

  return (
    <GlobalSearchContext.Provider value={value}>
      {children}
      {open ? (
        <CommandPalette
          onClose={closeSearch}
          intent={intent}
          excludeSymbols={compareExcludeSymbols}
          onCompareSelect={handleCompareSelect}
          registryBrowseHits={registryBrowseHits}
        />
      ) : null}
    </GlobalSearchContext.Provider>
  );
}
