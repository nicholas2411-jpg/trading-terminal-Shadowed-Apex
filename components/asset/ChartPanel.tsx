"use client";

import { useEffect, useRef } from "react";
import type { ISeriesApi, MouseEventParams, SeriesType, Time } from "lightweight-charts";
import {
  CandlestickSeries,
  ColorType,
  createChart,
  LineSeries,
  LineStyle,
  LineType,
} from "lightweight-charts";
import type { DrawingTool } from "@/components/asset/DrawingToolbar";
import {
  applyDrawingToSeries,
  createDrawingSeries,
  toChartTime,
} from "@/lib/chart-drawing-series";
import {
  hitTestDrawingPx,
  hitTestHandleIndex,
  zoneBoundsFromCorners,
} from "@/lib/drawing-geometry";
import type { LinePoint } from "@/lib/indicators";
import type { MockCandle } from "@/lib/mock-ohlc";
import type {
  ChartDrawing,
  DrawingPoint,
  DrawingType,
} from "@/lib/stores/drawings-store";

export type ChartCompareOverlay = {
  symbol: string;
  name: string | null;
  color: string;
  lineData: LinePoint[];
  legendPct: number;
};

export type ChartPanelProps = {
  primarySymbol: string;
  ohlc: MockCandle[];
  showSma: boolean;
  showEma: boolean;
  showRsi: boolean;
  smaData: LinePoint[];
  emaData: LinePoint[];
  rsiData: LinePoint[];
  /** Normalized % change series on overlay price scale; empty hides compare lines. */
  compareOverlays?: ChartCompareOverlay[];
  alertPriceLines?: { id: string; price: number; title: string }[];
  /** Drawings for the active asset (caller filters by symbol). */
  drawings: ChartDrawing[];
  activeTool: DrawingTool;
  selectedDrawingId: string | null;
  onSelectDrawing: (id: string | null) => void;
  onCommitDrawingPoints: (id: string, points: DrawingPoint[]) => void;
  onAddDrawing: (input: { type: DrawingType; points: DrawingPoint[] }) => void;
  /** Shown when OHLC failed to load or is empty (no mock fallback). */
  chartNotice?: string | null;
};

type ChartBundle = {
  chart: ReturnType<typeof createChart>;
  candle: ISeriesApi<"Candlestick", Time>;
  el: HTMLDivElement;
};

type AnySeries = ISeriesApi<SeriesType, Time>;

function asUnixTime(t: Time | undefined): number | null {
  if (t === undefined) return null;
  if (typeof t === "number" && Number.isFinite(t)) return t;
  return null;
}

function clonePoints(pts: DrawingPoint[]): DrawingPoint[] {
  return pts.map((p) => ({ time: p.time, price: p.price }));
}

export function ChartPanel({
  primarySymbol,
  ohlc,
  showSma,
  showEma,
  showRsi,
  smaData,
  emaData,
  rsiData,
  compareOverlays = [],
  alertPriceLines = [],
  drawings,
  activeTool,
  selectedDrawingId,
  onSelectDrawing,
  onCommitDrawingPoints,
  onAddDrawing,
  chartNotice = null,
}: ChartPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const chartBundleRef = useRef<ChartBundle | null>(null);
  const drawingSeriesFlatRef = useRef<AnySeries[]>([]);
  const seriesByDrawingIdRef = useRef<Map<string, AnySeries[]>>(new Map());
  const previewLineRef = useRef<AnySeries | null>(null);

  const drawingsRef = useRef(drawings);
  const activeToolRef = useRef(activeTool);
  const selectedDrawingIdRef = useRef(selectedDrawingId);
  const ohlcRef = useRef(ohlc);
  const handlersRef = useRef({
    onSelectDrawing,
    onCommitDrawingPoints,
    onAddDrawing,
  });

  useEffect(() => {
    drawingsRef.current = drawings;
    activeToolRef.current = activeTool;
    selectedDrawingIdRef.current = selectedDrawingId;
    ohlcRef.current = ohlc;
    handlersRef.current = {
      onSelectDrawing,
      onCommitDrawingPoints,
      onAddDrawing,
    };
  }, [
    drawings,
    activeTool,
    selectedDrawingId,
    ohlc,
    onSelectDrawing,
    onCommitDrawingPoints,
    onAddDrawing,
  ]);

  const placeRef = useRef<
    | { kind: "none" }
    | { kind: "trendline"; a: DrawingPoint }
    | { kind: "zone"; a: DrawingPoint }
  >({ kind: "none" });

  const dragRef = useRef<null | {
    id: string;
    mode: "handle" | "body";
    handleIndex?: number;
    startPoints: DrawingPoint[];
    anchorT: number;
    anchorP: number;
    currentPoints: DrawingPoint[];
  }>(null);

  useEffect(() => {
    placeRef.current = { kind: "none" };
  }, [activeTool]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const chartEl = el;

    const chart = createChart(chartEl, {
      layout: {
        background: { type: ColorType.Solid, color: "#12181f" },
        textColor: "#8b9cb3",
      },
      grid: {
        vertLines: { color: "#2d3848" },
        horzLines: { color: "#2d3848" },
      },
      width: chartEl.clientWidth,
      height: 400,
      rightPriceScale: { borderColor: "#2d3848" },
      timeScale: { borderColor: "#2d3848" },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#3ecf8e",
      downColor: "#e06c75",
      borderVisible: false,
      wickUpColor: "#3ecf8e",
      wickDownColor: "#e06c75",
    });
    candleSeries.setData([...ohlc]);

    for (const line of alertPriceLines) {
      candleSeries.createPriceLine({
        price: line.price,
        color: "#c9a227",
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        title: line.title,
        axisLabelVisible: true,
      });
    }

    if (showSma && smaData.length > 0) {
      const s = chart.addSeries(LineSeries, {
        color: "#e5c07b",
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: true,
      });
      s.setData([...smaData]);
    }

    if (showEma && emaData.length > 0) {
      const s = chart.addSeries(LineSeries, {
        color: "#61afef",
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: true,
      });
      s.setData([...emaData]);
    }

    for (const ov of compareOverlays) {
      if (ov.lineData.length === 0) continue;
      const cmp = chart.addSeries(LineSeries, {
        color: ov.color,
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: true,
        priceScaleId: "compare-pct",
        priceFormat: {
          type: "custom",
          minMove: 0.01,
          formatter: (p: number) =>
            `${Number(p) >= 0 ? "+" : ""}${Number(p).toFixed(2)}%`,
        },
      });
      cmp.setData([...ov.lineData]);
    }

    if (showRsi && rsiData.length > 0) {
      chart.addPane();
      const panes = chart.panes();
      if (panes[0]) panes[0].setStretchFactor(0.68);
      if (panes[1]) panes[1].setStretchFactor(0.32);

      const rsiSeries = chart.addSeries(
        LineSeries,
        {
          color: "#c678dd",
          lineWidth: 2,
          priceLineVisible: false,
          lastValueVisible: true,
        },
        1,
      );
      rsiSeries.setData([...rsiData]);
    }

    chartBundleRef.current = {
      chart,
      candle: candleSeries,
      el: chartEl,
    };

    function project(
      tSec: number,
      price: number,
    ): { x: number; y: number } | null {
      const x = chart.timeScale().timeToCoordinate(toChartTime(tSec));
      const y = candleSeries.priceToCoordinate(price);
      if (x === null || y === null) return null;
      return { x, y };
    }

    function clientToLogical(clientX: number, clientY: number) {
      const rect = chartEl.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    }

    function mapLogicalToTP(logicalX: number, logicalY: number) {
      const timeRaw = chart.timeScale().coordinateToTime(logicalX);
      const price = candleSeries.coordinateToPrice(logicalY);
      const tu = asUnixTime(timeRaw ?? undefined);
      if (tu === null || price === null) return null;
      return { t: tu, p: price };
    }

    const onClick = (param: MouseEventParams<Time>) => {
      const tool = activeToolRef.current;
      if (tool === "select" || !param.point) return;

      const tp = mapLogicalToTP(param.point.x, param.point.y);
      if (!tp) return;

      const bars = ohlcRef.current;
      if (bars.length < 1) return;

      if (tool === "hline") {
        const t0 = bars[0]!.time as number;
        const t1 = bars[bars.length - 1]!.time as number;
        handlersRef.current.onAddDrawing({
          type: "hline",
          points: [
            { time: t0, price: tp.p },
            { time: t1, price: tp.p },
          ],
        });
        placeRef.current = { kind: "none" };
        return;
      }

      if (tool === "trendline") {
        const st = placeRef.current;
        if (st.kind === "none") {
          placeRef.current = { kind: "trendline", a: { time: tp.t, price: tp.p } };
        } else if (st.kind === "trendline") {
          handlersRef.current.onAddDrawing({
            type: "trendline",
            points: [st.a, { time: tp.t, price: tp.p }],
          });
          placeRef.current = { kind: "none" };
        }
        return;
      }

      if (tool === "zone") {
        const st = placeRef.current;
        if (st.kind === "none") {
          placeRef.current = { kind: "zone", a: { time: tp.t, price: tp.p } };
        } else if (st.kind === "zone") {
          handlersRef.current.onAddDrawing({
            type: "zone",
            points: [st.a, { time: tp.t, price: tp.p }],
          });
          placeRef.current = { kind: "none" };
        }
      }
    };

    chart.subscribeClick(onClick);

    const onCrosshairMove = (param: MouseEventParams<Time>) => {
      const preview = previewLineRef.current;
      if (!preview || !param.point) {
        return;
      }

      const tool = activeToolRef.current;
      const st = placeRef.current;

      const tp = mapLogicalToTP(param.point.x, param.point.y);
      if (!tp) {
        preview.setData([]);
        return;
      }

      if (tool === "trendline" && st.kind === "trendline") {
        preview.applyOptions({
          lineStyle: LineStyle.Dashed,
          lineType: LineType.Simple,
        });
        preview.setData([
          { time: toChartTime(st.a.time), value: st.a.price },
          { time: toChartTime(tp.t), value: tp.p },
        ]);
        return;
      }

      if (tool === "zone" && st.kind === "zone") {
        const z = zoneBoundsFromCorners(st.a, { time: tp.t, price: tp.p });
        preview.applyOptions({
          lineStyle: LineStyle.Dashed,
          lineType: LineType.Simple,
        });
        preview.setData([
          { time: toChartTime(z.tMin), value: z.pMin },
          { time: toChartTime(z.tMax), value: z.pMin },
          { time: toChartTime(z.tMax), value: z.pMax },
          { time: toChartTime(z.tMin), value: z.pMax },
          { time: toChartTime(z.tMin), value: z.pMin },
        ]);
        return;
      }

      preview.setData([]);
    };

    chart.subscribeCrosshairMove(onCrosshairMove);

    function computeDraggedPoints(
      drawing: ChartDrawing,
      drag: NonNullable<(typeof dragRef)["current"]>,
      curT: number,
      curP: number,
    ): DrawingPoint[] {
      const dt = curT - drag.anchorT;
      const dp = curP - drag.anchorP;
      const sp = drag.startPoints;

      if (drag.mode === "body") {
        return sp.map((p) => ({ time: p.time + dt, price: p.price + dp }));
      }

      const hi = drag.handleIndex ?? 0;

      if (drawing.type === "trendline") {
        const next = clonePoints(sp);
        if (next[hi]) next[hi] = { time: curT, price: curP };
        return next;
      }

      if (drawing.type === "hline") {
        const next = clonePoints(sp);
        if (hi === 0) {
          next[0] = { time: curT, price: curP };
          next[1] = { ...next[1]!, price: curP };
        } else {
          next[1] = { time: curT, price: curP };
          next[0] = { ...next[0]!, price: curP };
        }
        return next;
      }

      if (drawing.type === "zone") {
        const next = clonePoints(sp);
        if (next[hi]) next[hi] = { time: curT, price: curP };
        return next;
      }

      return sp;
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (!chartBundleRef.current || !chartEl.contains(e.target as Node)) return;

      const { x, y } = clientToLogical(e.clientX, e.clientY);
      const tp = mapLogicalToTP(x, y);
      if (!tp) return;

      const tool = activeToolRef.current;
      const dList = drawingsRef.current;

      if (tool === "select") {
        const sel = selectedDrawingIdRef.current;
        if (sel) {
          const d = dList.find((x) => x.id === sel);
          if (d) {
            const hi = hitTestHandleIndex(d, x, y, project, 12);
            if (hi !== null) {
              dragRef.current = {
                id: sel,
                mode: "handle",
                handleIndex: hi,
                startPoints: clonePoints(d.points),
                anchorT: tp.t,
                anchorP: tp.p,
                currentPoints: clonePoints(d.points),
              };
              chartEl.setPointerCapture(e.pointerId);
              e.preventDefault();
              return;
            }
            const { hit, body } = hitTestDrawingPx(d, x, y, project, 10);
            if (hit && body) {
              dragRef.current = {
                id: sel,
                mode: "body",
                startPoints: clonePoints(d.points),
                anchorT: tp.t,
                anchorP: tp.p,
                currentPoints: clonePoints(d.points),
              };
              chartEl.setPointerCapture(e.pointerId);
              e.preventDefault();
              return;
            }
          }
        }

        for (const d of [...dList].reverse()) {
          const { hit } = hitTestDrawingPx(d, x, y, project, 10);
          if (hit) {
            handlersRef.current.onSelectDrawing(d.id);
            e.preventDefault();
            return;
          }
        }
        handlersRef.current.onSelectDrawing(null);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const { x, y } = clientToLogical(e.clientX, e.clientY);
      const tp = mapLogicalToTP(x, y);
      if (!tp) return;

      const d = drawingsRef.current.find((x) => x.id === drag.id);
      if (!d) return;

      const nextPts = computeDraggedPoints(d, drag, tp.t, tp.p);
      drag.currentPoints = nextPts;

      const apis = seriesByDrawingIdRef.current.get(drag.id);
      if (apis) applyDrawingToSeries({ ...d, points: nextPts }, apis);
    };

    const onPointerUp = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      dragRef.current = null;
      try {
        chartEl.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      handlersRef.current.onCommitDrawingPoints(drag.id, drag.currentPoints);
    };

    chartEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    const ro = new ResizeObserver(() => {
      chart.applyOptions({ width: chartEl.clientWidth });
    });
    ro.observe(chartEl);

    return () => {
      chart.unsubscribeClick(onClick);
      chart.unsubscribeCrosshairMove(onCrosshairMove);
      chartEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      ro.disconnect();
      drawingSeriesFlatRef.current = [];
      seriesByDrawingIdRef.current = new Map();
      previewLineRef.current = null;
      chartBundleRef.current = null;
      dragRef.current = null;
      chart.remove();
    };
  }, [
    ohlc,
    showSma,
    showEma,
    showRsi,
    smaData,
    emaData,
    rsiData,
    compareOverlays,
    alertPriceLines,
  ]);

  useEffect(() => {
    const b = chartBundleRef.current;
    if (!b) return;

    const { chart } = b;

    for (const s of drawingSeriesFlatRef.current) {
      chart.removeSeries(s);
    }
    drawingSeriesFlatRef.current = [];
    seriesByDrawingIdRef.current = new Map();

    if (previewLineRef.current) {
      chart.removeSeries(previewLineRef.current);
      previewLineRef.current = null;
    }

    const flat: AnySeries[] = [];
    for (const d of drawings) {
      const list = createDrawingSeries(chart, d, d.id === selectedDrawingId);
      seriesByDrawingIdRef.current.set(d.id, list);
      flat.push(...list);
    }
    drawingSeriesFlatRef.current = flat;

    const preview = chart.addSeries(LineSeries, {
      color: "rgba(255,255,255,0.45)",
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      lineType: LineType.Simple,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    preview.setData([]);
    previewLineRef.current = preview;
  }, [drawings, selectedDrawingId, primarySymbol, ohlc]);

  return (
    <section className="mt-2" aria-label="Price chart">
      {chartNotice ? (
        <p className="mb-2 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1.5 font-mono text-[11px] text-amber-200/90">
          {chartNotice}
        </p>
      ) : null}
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] text-[var(--terminal-muted)]">
        <span className="flex items-center gap-1.5">
          <span className="inline-block size-2 rounded-sm bg-[#3ecf8e]" aria-hidden />
          <span>
            <span className="text-[var(--terminal-text)]">{primarySymbol}</span>
            <span className="text-[var(--terminal-muted)]"> · candles</span>
          </span>
        </span>
        {compareOverlays.length > 0
          ? compareOverlays.map((ov) => (
              <span
                key={ov.symbol}
                className="flex flex-wrap items-center gap-1.5"
              >
                <span
                  className="inline-block h-0.5 w-4 rounded-sm"
                  style={{ backgroundColor: ov.color }}
                  aria-hidden
                />
                <span className="text-[var(--terminal-text)]">{ov.symbol}</span>
                {ov.name ? (
                  <span className="max-w-[120px] truncate text-[var(--terminal-muted)]">
                    ({ov.name})
                  </span>
                ) : null}
                <span
                  className={
                    ov.legendPct > 0
                      ? "text-emerald-400"
                      : ov.legendPct < 0
                        ? "text-red-400"
                        : "text-[var(--terminal-muted)]"
                  }
                >
                  {ov.legendPct >= 0 ? "+" : ""}
                  {ov.legendPct.toFixed(2)}%
                </span>
              </span>
            ))
          : null}
      </div>
      <div
        ref={containerRef}
        className="h-[400px] min-h-[320px] w-full overflow-hidden rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)]"
      />
    </section>
  );
}
