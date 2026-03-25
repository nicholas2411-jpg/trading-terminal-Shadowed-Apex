"use client";

import { useEffect } from "react";
import { useDrawingsStore } from "@/lib/stores/drawings-store";

export type DrawingTool = "select" | "trendline" | "hline" | "zone";

type DrawingToolbarProps = {
  activeTool: DrawingTool;
  onActiveToolChange: (tool: DrawingTool) => void;
  selectedDrawingId: string | null;
  onDeleteSelected: () => void;
};

const BTN =
  "rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)] transition-colors hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]";

const BTN_ACTIVE =
  "border-[var(--terminal-accent)] text-[var(--terminal-accent)] bg-[var(--terminal-surface)]";

export function DrawingToolbar({
  activeTool,
  onActiveToolChange,
  selectedDrawingId,
  onDeleteSelected,
}: DrawingToolbarProps) {
  useEffect(() => {
    void useDrawingsStore.persist.rehydrate();
  }, []);

  return (
    <div
      className="flex flex-wrap items-center gap-1.5 border-l border-[var(--terminal-border)] pl-2"
      role="toolbar"
      aria-label="Chart drawing tools"
    >
      <button
        type="button"
        className={`${BTN} ${activeTool === "select" ? BTN_ACTIVE : ""}`}
        onClick={() => onActiveToolChange("select")}
        aria-pressed={activeTool === "select"}
      >
        Select
      </button>
      <button
        type="button"
        className={`${BTN} ${activeTool === "trendline" ? BTN_ACTIVE : ""}`}
        onClick={() => onActiveToolChange("trendline")}
        aria-pressed={activeTool === "trendline"}
      >
        Trendline
      </button>
      <button
        type="button"
        className={`${BTN} ${activeTool === "hline" ? BTN_ACTIVE : ""}`}
        onClick={() => onActiveToolChange("hline")}
        aria-pressed={activeTool === "hline"}
      >
        Horizontal
      </button>
      <button
        type="button"
        className={`${BTN} ${activeTool === "zone" ? BTN_ACTIVE : ""}`}
        onClick={() => onActiveToolChange("zone")}
        aria-pressed={activeTool === "zone"}
      >
        Zone
      </button>
      <button
        type="button"
        className={`${BTN} ${!selectedDrawingId ? "opacity-40" : ""}`}
        disabled={!selectedDrawingId}
        onClick={onDeleteSelected}
        aria-label="Delete selected drawing"
      >
        Delete
      </button>
    </div>
  );
}
