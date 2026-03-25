"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo } from "react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { AssetDetailContent } from "@/components/asset/AssetDetailContent";
import { useWatchlistStore } from "@/lib/stores/watchlist-store";

function normalizeSymbolParam(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }
  const s = decoded.trim().toUpperCase();
  return s.length > 0 ? s : null;
}

export default function AssetPage() {
  const params = useParams();
  const raw = params?.symbol;
  const segment = Array.isArray(raw) ? raw[0] : raw;
  const symbol = useMemo(
    () => normalizeSymbolParam(segment),
    [segment],
  );
  const setActiveSymbol = useWatchlistStore((s) => s.setActiveSymbol);

  useEffect(() => {
    if (symbol) setActiveSymbol(symbol);
  }, [symbol, setActiveSymbol]);

  if (!symbol) {
    return (
      <AuthGuard>
        <div className="p-6">
          <p className="font-mono text-sm text-[var(--terminal-muted)]">
            Invalid or missing symbol. Use the watchlist to open an asset, or check the URL.
          </p>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <AssetDetailContent key={symbol} symbol={symbol} />
    </AuthGuard>
  );
}
