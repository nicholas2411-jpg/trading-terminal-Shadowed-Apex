"use client";

import { useEffect, useState } from "react";

/**
 * Simulates a ticking last price from `seedClose` so local alerts can fire on crosses.
 * Resets when `seedClose` or `resetKey` changes.
 */
export function useMockLivePrice(seedClose: number, resetKey: string) {
  const [{ price, prevPrice }, setBoth] = useState({
    price: seedClose,
    prevPrice: seedClose,
  });

  useEffect(() => {
    const t = window.setTimeout(() => {
      setBoth({ price: seedClose, prevPrice: seedClose });
    }, 0);
    return () => window.clearTimeout(t);
  }, [seedClose, resetKey]);

  useEffect(() => {
    if (!Number.isFinite(seedClose) || seedClose === 0) return;
    const id = window.setInterval(() => {
      setBoth(({ price: p }) => {
        const delta = (Math.random() - 0.5) * (Math.abs(p) * 0.006 + 0.35);
        const next = Math.round((p + delta) * 100) / 100;
        return { prevPrice: p, price: next };
      });
    }, 2000);
    return () => window.clearInterval(id);
  }, [seedClose, resetKey]);

  return { price, prevPrice };
}
