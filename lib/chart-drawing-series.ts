import type {
  IChartApi,
  ISeriesApi,
  SeriesType,
  Time,
  UTCTimestamp,
} from "lightweight-charts";
import {
  BaselineSeries,
  LineSeries,
  LineStyle,
  LineType,
} from "lightweight-charts";
import { zoneBoundsFromCorners } from "@/lib/drawing-geometry";
import type { ChartDrawing } from "@/lib/stores/drawings-store";

export function toChartTime(sec: number): Time {
  return sec as UTCTimestamp;
}

export function withAlpha(color: string, alpha: number): string {
  if (color.startsWith("rgba")) return color;
  if (color.startsWith("#") && color.length === 7) {
    const r = Number.parseInt(color.slice(1, 3), 16);
    const g = Number.parseInt(color.slice(3, 5), 16);
    const b = Number.parseInt(color.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }
  return color;
}

/**
 * Creates main (+ optional handle marker) series for one drawing. Caller tracks for `removeSeries`.
 */
export function createDrawingSeries(
  chart: IChartApi,
  drawing: ChartDrawing,
  selected: boolean,
): ISeriesApi<SeriesType, Time>[] {
  const out: ISeriesApi<SeriesType, Time>[] = [];

  if (drawing.type === "trendline" && drawing.points.length >= 2) {
    const [a, b] = drawing.points;
    const line = chart.addSeries(LineSeries, {
      color: drawing.color,
      lineWidth: 2,
      lineStyle: LineStyle.Solid,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    line.setData([
      { time: toChartTime(a.time), value: a.price },
      { time: toChartTime(b.time), value: b.price },
    ]);
    out.push(line);
    if (selected) {
      const h = chart.addSeries(LineSeries, {
        color: drawing.color,
        lineWidth: 2,
        lineStyle: LineStyle.Solid,
        pointMarkersVisible: true,
        pointMarkersRadius: 5,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
      });
      h.setData([
        { time: toChartTime(a.time), value: a.price },
        { time: toChartTime(b.time), value: b.price },
      ]);
      out.push(h);
    }
    return out;
  }

  if (drawing.type === "hline" && drawing.points.length >= 2) {
    const [a, b] = drawing.points;
    const line = chart.addSeries(LineSeries, {
      color: drawing.color,
      lineWidth: 2,
      lineStyle: LineStyle.Dashed,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    line.setData([
      { time: toChartTime(a.time), value: a.price },
      { time: toChartTime(b.time), value: b.price },
    ]);
    out.push(line);
    if (selected) {
      const h = chart.addSeries(LineSeries, {
        color: drawing.color,
        lineWidth: 2,
        lineStyle: LineStyle.Solid,
        pointMarkersVisible: true,
        pointMarkersRadius: 5,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
      });
      h.setData([
        { time: toChartTime(a.time), value: a.price },
        { time: toChartTime(b.time), value: b.price },
      ]);
      out.push(h);
    }
    return out;
  }

  if (drawing.type === "zone" && drawing.points.length >= 2) {
    const z = zoneBoundsFromCorners(drawing.points[0], drawing.points[1]);
    const base = chart.addSeries(BaselineSeries, {
      baseValue: { type: "price", price: z.pMin },
      topFillColor1: withAlpha(drawing.color, 0.34),
      topFillColor2: withAlpha(drawing.color, 0.06),
      topLineColor: drawing.color,
      bottomFillColor1: "rgba(0,0,0,0)",
      bottomFillColor2: "rgba(0,0,0,0)",
      bottomLineColor: "rgba(0,0,0,0)",
      lineWidth: 1,
      lineStyle: LineStyle.Solid,
      lineType: LineType.Simple,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    base.setData([
      { time: toChartTime(z.tMin), value: z.pMax },
      { time: toChartTime(z.tMax), value: z.pMax },
    ]);
    out.push(base);
    if (selected) {
      const [c0, c1] = drawing.points;
      const h = chart.addSeries(LineSeries, {
        color: drawing.color,
        lineWidth: 2,
        lineStyle: LineStyle.Solid,
        pointMarkersVisible: true,
        pointMarkersRadius: 5,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
      });
      h.setData([
        { time: toChartTime(c0.time), value: c0.price },
        { time: toChartTime(c1.time), value: c1.price },
      ]);
      out.push(h);
    }
    return out;
  }

  return out;
}

/** Update series data after a drag (same structure as createDrawingSeries). */
export function applyDrawingToSeries(
  drawing: ChartDrawing,
  seriesList: ISeriesApi<SeriesType, Time>[],
): void {
  const main = seriesList[0];
  const handle = seriesList[1];
  if (!main) return;

  if (drawing.type === "trendline" || drawing.type === "hline") {
    const [a, b] = drawing.points;
    const d = [
      { time: toChartTime(a.time), value: a.price },
      { time: toChartTime(b.time), value: b.price },
    ];
    main.setData(d);
    if (handle) handle.setData(d);
    return;
  }

  if (drawing.type === "zone") {
    const z = zoneBoundsFromCorners(drawing.points[0], drawing.points[1]);
    const baseline = main as ISeriesApi<"Baseline", Time>;
    baseline.applyOptions({
      baseValue: { type: "price", price: z.pMin },
    });
    baseline.setData([
      { time: toChartTime(z.tMin), value: z.pMax },
      { time: toChartTime(z.tMax), value: z.pMax },
    ]);
    if (handle && drawing.points.length >= 2) {
      const [c0, c1] = drawing.points;
      handle.setData([
        { time: toChartTime(c0.time), value: c0.price },
        { time: toChartTime(c1.time), value: c1.price },
      ]);
    }
  }
}
