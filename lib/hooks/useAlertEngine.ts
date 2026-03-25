"use client";

import { useEffect, useRef } from "react";
import { checkAlertTrigger, formatTriggerMessage } from "@/lib/alert-logic";
import { useAlertsStore } from "@/lib/stores/alerts-store";

/**
 * Evaluates active alerts for `symbol` when the mock price moves from `prevPrice` to `currPrice`.
 */
export function useAlertEngine(
  symbol: string,
  prevPrice: number,
  currPrice: number,
  onTriggered: (message: string) => void,
) {
  const alerts = useAlertsStore((s) => s.alerts);
  const markTriggered = useAlertsStore((s) => s.markTriggered);
  const sym = symbol.trim().toUpperCase();
  const onTriggeredRef = useRef(onTriggered);

  useEffect(() => {
    onTriggeredRef.current = onTriggered;
  }, [onTriggered]);

  useEffect(() => {
    if (prevPrice === currPrice) return;
    const relevant = alerts.filter((a) => a.symbol === sym && a.active);
    for (const a of relevant) {
      if (checkAlertTrigger(a, prevPrice, currPrice)) {
        markTriggered(a.id);
        onTriggeredRef.current(formatTriggerMessage(a, sym));
      }
    }
  }, [alerts, sym, prevPrice, currPrice, markTriggered]);
}
