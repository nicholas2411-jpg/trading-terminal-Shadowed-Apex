"use client";

import { useEffect } from "react";
import { MetricTooltip } from "@/components/MetricTooltip";
import { useTerminalStore } from "@/lib/stores/terminal-store";
import { connect, disconnect, onMessage } from "@/ws/binance-client";

export function HomeContent() {
  const connectionStatus = useTerminalStore((s) => s.connectionStatus);
  const lastPrice = useTerminalStore((s) => s.lastPrice);

  useEffect(() => {
    connect();
    const off = onMessage(() => {
      /* placeholder for future order book / tape wiring */
    });
    return () => {
      off();
      disconnect();
    };
  }, []);

  const statusStyles: Record<string, string> = {
    connecting: "text-[var(--terminal-warning)]",
    connected: "text-[var(--terminal-accent)]",
    disconnected: "text-[var(--terminal-muted)]",
  };

  return (
    <div className="p-6">
      <h1 className="font-mono text-lg font-semibold tracking-tight text-[var(--terminal-text)]">
        Market overview
      </h1>
      <p className="mt-1 max-w-xl text-sm text-[var(--terminal-muted)]">
        Stub stream (Binance client placeholder). Status and price update below.
      </p>

      <dl className="mt-8 grid max-w-md gap-4 font-mono text-sm">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--terminal-border)] pb-3">
          <dt className="text-[var(--terminal-muted)]">Feed</dt>
          <dd className={statusStyles[connectionStatus] ?? ""}>{connectionStatus}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-b border-[var(--terminal-border)] pb-3">
          <dt className="text-[var(--terminal-muted)]">
            <MetricTooltip label="Last price">
              <span>Last price</span>
            </MetricTooltip>
          </dt>
          <dd className="tabular-nums text-[var(--terminal-text)]">
            {lastPrice === null ? "—" : lastPrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </dd>
        </div>
      </dl>
    </div>
  );
}
