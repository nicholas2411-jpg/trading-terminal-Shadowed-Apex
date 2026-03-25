"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "settings:dataMode";

export type DataMode = "mock" | "real";

const DEFAULT_MODE: DataMode = "mock";

function readStoredMode(): DataMode {
  if (typeof window === "undefined") return DEFAULT_MODE;
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "mock" || v === "real") return v;
  } catch {
    /* ignore */
  }
  return DEFAULT_MODE;
}

/**
 * Client settings persisted in localStorage. `dataMode` is UI-only until wired to data fetchers.
 */
export function useSettings() {
  const [dataMode, setDataModeState] = useState<DataMode>(DEFAULT_MODE);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setDataModeState(readStoredMode());
    setIsReady(true);
  }, []);

  const setDataMode = useCallback((mode: DataMode) => {
    setDataModeState(mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      /* ignore */
    }
  }, []);

  return useMemo(
    () => ({ dataMode, setDataMode, isReady }),
    [dataMode, setDataMode, isReady],
  );
}
