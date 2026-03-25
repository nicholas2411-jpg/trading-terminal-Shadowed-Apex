"use client";

import { TIMEFRAMES, type Timeframe } from "@/lib/mock-ohlc";

type TimeframeSelectorProps = {
  value: Timeframe;
  onChange: (tf: Timeframe) => void;
};

export function TimeframeSelector({ value, onChange }: TimeframeSelectorProps) {
  return (
    <div
      className="flex flex-wrap gap-1.5"
      role="group"
      aria-label="Chart timeframe"
    >
      {TIMEFRAMES.map((tf) => {
        const active = value === tf;
        return (
          <button
            key={tf}
            type="button"
            onClick={() => onChange(tf)}
            className={`rounded border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)] ${
              active
                ? "border-[var(--terminal-accent)] bg-[var(--terminal-surface-elevated)] text-[var(--terminal-accent)]"
                : "border-[var(--terminal-border)] bg-[var(--terminal-bg)] text-[var(--terminal-muted)] hover:border-[var(--terminal-border)] hover:text-[var(--terminal-text)]"
            }`}
            aria-pressed={active}
          >
            {tf}
          </button>
        );
      })}
    </div>
  );
}
