"use client";

type MetricTooltipProps = {
  /** Metric name shown in the tooltip copy */
  label: string;
  children: React.ReactNode;
  /** Optional override; defaults to generic placeholder text */
  description?: string;
};

/**
 * Beginner-friendly hint for a metric; placeholder copy until the education layer ships.
 */
export function MetricTooltip({ label, children, description }: MetricTooltipProps) {
  const body =
    description ??
    `Placeholder: ${label} — a short, plain-language definition will appear here for new traders. Live data is not wired yet.`;

  return (
    <span className="group relative inline-flex items-center gap-2 align-middle">
      {children}
      <button
        type="button"
        className="inline-flex size-5 shrink-0 items-center justify-center rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface-elevated)] text-[10px] font-semibold text-[var(--terminal-muted)] transition-colors hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]"
        aria-label={`What is ${label}?`}
      >
        ?
      </button>
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute bottom-full left-0 z-50 mb-2 w-60 rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] px-3 py-2 text-left text-xs leading-snug text-[var(--terminal-text)] shadow-lg group-hover:visible group-focus-within:visible"
      >
        <strong className="font-semibold text-[var(--terminal-text)]">{label}.</strong> {body}
      </span>
    </span>
  );
}
