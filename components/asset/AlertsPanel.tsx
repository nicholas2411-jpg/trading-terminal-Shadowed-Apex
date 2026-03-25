"use client";

import { useEffect, useMemo, useState } from "react";
import type { AlertType, PriceAlert } from "@/lib/stores/alerts-store";
import { useAlertsStore } from "@/lib/stores/alerts-store";

const TYPE_OPTIONS: { value: AlertType; label: string }[] = [
  { value: "above", label: "Price above" },
  { value: "below", label: "Price below" },
  { value: "pctUp", label: "% up from now" },
  { value: "pctDown", label: "% down from now" },
];

type AlertsPanelProps = {
  symbol: string;
  /** Live mock price used when creating pct alerts. */
  currentPrice: number;
};

function statusLabel(a: PriceAlert): string {
  if (a.active) return "Active";
  if (a.triggeredAt) return "Triggered";
  return "Off";
}

export function AlertsPanel({ symbol, currentPrice }: AlertsPanelProps) {
  const alerts = useAlertsStore((s) => s.alerts);
  const addAlert = useAlertsStore((s) => s.addAlert);
  const removeAlert = useAlertsStore((s) => s.removeAlert);

  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<AlertType>("above");
  const [formValue, setFormValue] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    void useAlertsStore.persist.rehydrate();
  }, []);

  const sym = symbol.trim().toUpperCase();
  const rows = useMemo(
    () => alerts.filter((a) => a.symbol === sym),
    [alerts, sym],
  );

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const raw = formValue.trim();
    const num = Number.parseFloat(raw);
    if (!Number.isFinite(num) || num <= 0) {
      setFormError("Enter a positive number.");
      return;
    }
    if ((formType === "above" || formType === "below") && !Number.isFinite(currentPrice)) {
      setFormError("Wait for a valid price tick.");
      return;
    }
    addAlert({
      symbol: sym,
      type: formType,
      value: num,
      currentPrice: Number.isFinite(currentPrice) ? currentPrice : num,
    });
    setFormValue("");
    setShowForm(false);
  }

  return (
    <section className="mt-6" aria-label="Price alerts">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
          Alerts
        </h2>
        <button
          type="button"
          onClick={() => {
            setShowForm((v) => !v);
            setFormError(null);
          }}
          className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)] transition-colors hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)]"
        >
          {showForm ? "Cancel" : "Add alert"}
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleCreate}
          className="mb-3 rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] p-3 font-mono text-xs"
        >
          <div className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="alert-type">
              Alert type
            </label>
            <select
              id="alert-type"
              value={formType}
              onChange={(e) => setFormType(e.target.value as AlertType)}
              className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] px-2 py-1.5 text-[var(--terminal-text)]"
            >
              {TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="alert-value">
              Value
            </label>
            <input
              id="alert-value"
              type="number"
              step="any"
              min={0}
              value={formValue}
              onChange={(e) => setFormValue(e.target.value)}
              placeholder={formType === "pctUp" || formType === "pctDown" ? "%" : "Price"}
              className="min-w-[100px] flex-1 rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] px-2 py-1.5 text-[var(--terminal-text)]"
            />
            <button
              type="submit"
              className="rounded border border-[var(--terminal-accent)] bg-[var(--terminal-surface-elevated)] px-3 py-1.5 font-semibold text-[var(--terminal-accent)]"
            >
              Create
            </button>
          </div>
          <p className="mt-2 text-[10px] text-[var(--terminal-muted)]">
            Mock live price updates every ~2s. % alerts anchor to the price when you create them.
          </p>
          {formError ? (
            <p className="mt-2 text-[11px] text-red-400" role="alert">
              {formError}
            </p>
          ) : null}
        </form>
      ) : null}

      {rows.length === 0 ? (
        <p className="text-sm text-[var(--terminal-muted)]">
          No alerts for {sym}. Add one to get a toast when the mock price crosses your level.
        </p>
      ) : (
        <ul className="space-y-2 font-mono text-xs">
          {rows.map((a) => (
            <li
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-3 py-2"
            >
              <div className="min-w-0">
                <span className="text-[var(--terminal-text)]">
                  {TYPE_OPTIONS.find((o) => o.value === a.type)?.label ?? a.type}
                </span>
                <span className="mx-1.5 text-[var(--terminal-border)]">·</span>
                <span className="tabular-nums text-[var(--terminal-muted)]">
                  {a.type === "pctUp" || a.type === "pctDown"
                    ? `${a.value}% → ${a.thresholdPrice.toFixed(2)}`
                    : String(a.value)}
                </span>
                <span
                  className={`ml-2 text-[10px] font-semibold uppercase ${
                    a.active
                      ? "text-[var(--terminal-accent)]"
                      : "text-[var(--terminal-muted)]"
                  }`}
                >
                  {statusLabel(a)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeAlert(a.id)}
                className="shrink-0 rounded px-2 py-0.5 text-[var(--terminal-muted)] hover:bg-[var(--terminal-border)] hover:text-[var(--terminal-text)]"
                aria-label="Remove alert"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
