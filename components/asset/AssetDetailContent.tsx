"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { AlertsPanel } from "@/components/asset/AlertsPanel";
import { AssetHeader } from "@/components/asset/AssetHeader";
import { CompareControls } from "@/components/asset/CompareControls";
import { ChartPanel, type ChartCompareOverlay } from "@/components/asset/ChartPanel";
import {
  DrawingToolbar,
  type DrawingTool,
} from "@/components/asset/DrawingToolbar";
import { FundamentalsPanel } from "@/components/asset/FundamentalsPanel";
import { IndicatorsPanel } from "@/components/asset/IndicatorsPanel";
import { NewsPanel } from "@/components/asset/NewsPanel";
import { OrderBookPanel } from "@/components/asset/OrderBookPanel";
import { TradesTapePanel } from "@/components/asset/TradesTapePanel";
import { ValuationPanel } from "@/components/asset/ValuationPanel";
import { TimeframeSelector } from "@/components/asset/TimeframeSelector";
import { priceLineTitle } from "@/lib/alert-logic";
import { buildComparePercentLine } from "@/lib/compare-line";
import { useAlertEngine } from "@/lib/hooks/useAlertEngine";
import { useMockLivePrice } from "@/lib/hooks/useMockLivePrice";
import { useYahooFundamentals } from "@/lib/hooks/useYahooFundamentals";
import { DEFAULT_PERIOD, ema, rsi, sma } from "@/lib/indicators";
import {
  quoteDtoDescription,
  quoteDtoToFundamentals,
} from "@/lib/real-data/mappers";
import { getCachedCompareOhlc } from "@/lib/compare-ohlc-cache";
import { getAssetOrFallback, toValuationMetrics } from "@/lib/mock-assets";
import { getMockSeedCloseForSymbol } from "@/lib/mock-price-seed";
import {
  MOCK_OHLC_BY_TIMEFRAME,
  type MockCandle,
  type Timeframe,
} from "@/lib/mock-ohlc";
import { useAlertsStore } from "@/lib/stores/alerts-store";
import type { DrawingPoint, DrawingType } from "@/lib/stores/drawings-store";
import { useDrawingsStore } from "@/lib/stores/drawings-store";
import { usePortfolioStore } from "@/lib/stores/portfolio-store";
import {
  EMPTY_COMPARISONS,
  useCompareStore,
} from "@/lib/stores/compare-store";
import { normalizeSymbol } from "@/lib/symbol-normalization";

function fmtLvl(n: number | null): string {
  if (n == null || !Number.isFinite(n)) return "—";
  return n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

type AssetDetailContentProps = {
  symbol: string;
};

export function AssetDetailContent({ symbol }: AssetDetailContentProps) {
  const asset = useMemo(() => getAssetOrFallback(symbol), [symbol]);
  const yahooSym = useMemo(() => normalizeSymbol(symbol), [symbol]);
  const symUpper = useMemo(() => symbol.trim().toUpperCase(), [symbol]);

  const alerts = useAlertsStore((s) => s.alerts);
  const drawingsAll = useDrawingsStore((s) => s.drawings);
  const addDrawing = useDrawingsStore((s) => s.addDrawing);
  const updateDrawing = useDrawingsStore((s) => s.updateDrawing);
  const removeDrawing = useDrawingsStore((s) => s.removeDrawing);
  const addPosition = usePortfolioStore((s) => s.addPosition);

  const [timeframe, setTimeframe] = useState<Timeframe>(
    () => getAssetOrFallback(symbol).defaultTimeframe,
  );
  const [showSma, setShowSma] = useState(false);
  const [showEma, setShowEma] = useState(false);
  const [showRsi, setShowRsi] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [activeDrawingTool, setActiveDrawingTool] =
    useState<DrawingTool>("select");
  const [selectedDrawingId, setSelectedDrawingId] = useState<string | null>(
    null,
  );
  const [showAddPosition, setShowAddPosition] = useState(false);
  const [posQty, setPosQty] = useState("");
  const [posAvg, setPosAvg] = useState("");
  const [posError, setPosError] = useState<string | null>(null);

  const ohlc = useMemo(
    () => MOCK_OHLC_BY_TIMEFRAME[timeframe],
    [timeframe],
  );
  const {
    quote: fundQuote,
    error: fundError,
    loading: fundLoading,
  } = useYahooFundamentals(yahooSym);

  const seedClose = useMemo(
    () => getMockSeedCloseForSymbol(asset.symbol),
    [asset.symbol],
  );
  const { price: livePrice, prevPrice: livePrev } = useMockLivePrice(
    seedClose,
    symUpper,
  );

  const pctChangeDecimal =
    seedClose !== 0 && Number.isFinite(seedClose) && Number.isFinite(livePrice)
      ? (livePrice - seedClose) / seedClose
      : null;

  const displayLastForWidgets = Number.isFinite(livePrice) ? livePrice : 0;

  const onAlertTriggered = useCallback((message: string) => {
    setToast(message);
  }, []);

  useAlertEngine(symbol, livePrev, livePrice, onAlertTriggered);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    void usePortfolioStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    void useCompareStore.persist.rehydrate();
  }, []);

  const comparisons = useCompareStore(
    (s) => s.comparisonsByPrimary[symUpper] ?? EMPTY_COMPARISONS,
  );

  const compareOhlcBySymbol = useMemo(() => {
    const o: Record<string, MockCandle[]> = {};
    for (const c of comparisons) {
      o[c.symbol.toUpperCase()] = getCachedCompareOhlc(c.symbol, timeframe);
    }
    return o;
  }, [comparisons, timeframe]);

  const compareOverlays: ChartCompareOverlay[] = useMemo(() => {
    if (!comparisons.length || !ohlc.length) return [];
    return comparisons.map((c) => {
      const co = compareOhlcBySymbol[c.symbol.toUpperCase()] ?? [];
      const lineData = buildComparePercentLine(ohlc, co);
      const legendPct =
        lineData.length > 0 ? (lineData[lineData.length - 1]?.value ?? 0) : 0;
      const meta = getAssetOrFallback(c.symbol);
      return {
        symbol: c.symbol,
        name: meta.name,
        color: c.color,
        lineData,
        legendPct,
      };
    });
  }, [comparisons, ohlc, compareOhlcBySymbol]);

  const smaData = useMemo(() => sma(ohlc, DEFAULT_PERIOD), [ohlc]);
  const emaData = useMemo(() => ema(ohlc, DEFAULT_PERIOD), [ohlc]);
  const rsiData = useMemo(() => rsi(ohlc, DEFAULT_PERIOD), [ohlc]);

  const mergedFundamentals = useMemo(() => {
    if (fundQuote) return quoteDtoToFundamentals(fundQuote);
    return asset.fundamentals;
  }, [fundQuote, asset.fundamentals]);

  const description = useMemo(() => {
    if (fundQuote) return quoteDtoDescription(fundQuote);
    return asset.description;
  }, [fundQuote, asset.description]);

  const displayName =
    fundQuote?.longName ?? fundQuote?.shortName ?? asset.name;
  const displayType = fundQuote?.assetType ?? asset.type;

  const fundamentalsDataUnavailable =
    !fundLoading && fundError && !fundQuote ? fundError : null;

  const drawingsForSymbol = useMemo(
    () => drawingsAll.filter((d) => d.symbol === symUpper),
    [drawingsAll, symUpper],
  );

  const alertPriceLines = useMemo(
    () =>
      alerts
        .filter((a) => a.symbol === symUpper && a.active)
        .map((a) => ({
          id: a.id,
          price: a.thresholdPrice,
          title: priceLineTitle(a),
        })),
    [alerts, symUpper],
  );

  useEffect(() => {
    const t = window.setTimeout(() => setSelectedDrawingId(null), 0);
    return () => window.clearTimeout(t);
  }, [symUpper]);

  const handleAddDrawing = useCallback(
    (input: { type: DrawingType; points: DrawingPoint[] }) => {
      addDrawing({
        symbol: symUpper,
        type: input.type,
        points: input.points,
      });
      setActiveDrawingTool("select");
    },
    [addDrawing, symUpper],
  );

  const handleCommitDrawingPoints = useCallback(
    (id: string, points: DrawingPoint[]) => {
      updateDrawing(id, points);
    },
    [updateDrawing],
  );

  const handleDeleteSelectedDrawing = useCallback(() => {
    if (!selectedDrawingId) return;
    removeDrawing(selectedDrawingId);
    setSelectedDrawingId(null);
  }, [removeDrawing, selectedDrawingId]);

  const handleSubmitPosition = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      setPosError(null);
      const qty = Number.parseFloat(posQty.replace(/,/g, ""));
      const avg = Number.parseFloat(posAvg.replace(/,/g, ""));
      if (!Number.isFinite(qty) || qty === 0) {
        setPosError("Enter a non-zero quantity.");
        return;
      }
      if (!Number.isFinite(avg) || avg <= 0) {
        setPosError("Enter a positive average price.");
        return;
      }
      addPosition(symUpper, qty, avg);
      setToast(`Added position in ${symUpper}`);
      setPosQty("");
      setPosAvg("");
      setShowAddPosition(false);
    },
    [addPosition, posAvg, posQty, symUpper],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Backspace" && e.key !== "Delete") return;
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.isContentEditable)
      ) {
        return;
      }
      if (!selectedDrawingId) return;
      e.preventDefault();
      removeDrawing(selectedDrawingId);
      setSelectedDrawingId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [removeDrawing, selectedDrawingId]);

  return (
    <div className="p-6">
      {toast ? (
        <div
          className="fixed bottom-6 left-1/2 z-[160] max-w-md -translate-x-1/2 rounded border border-[var(--terminal-accent)] bg-[var(--terminal-surface)] px-4 py-2 font-mono text-xs text-[var(--terminal-text)] shadow-lg"
          role="status"
        >
          {toast}
        </div>
      ) : null}

      <AssetHeader
        symbol={asset.symbol}
        name={displayName}
        assetType={displayType}
        sector={asset.sector}
        industry={asset.industry}
        lastPrice={livePrice}
        previousClose={seedClose}
        pctChange={pctChangeDecimal}
        currency={fundQuote?.currency ?? null}
        marketCap={mergedFundamentals.marketCap}
        volume={mergedFundamentals.volume}
        dayHigh={mergedFundamentals.high24h}
        dayLow={mergedFundamentals.low24h}
        week52High={
          fundQuote ? fmtLvl(fundQuote.fiftyTwoWeekHigh) : null
        }
        week52Low={fundQuote ? fmtLvl(fundQuote.fiftyTwoWeekLow) : null}
        quoteError={null}
      />
      <div className="mt-3 flex flex-col gap-2 border-b border-[var(--terminal-border)] pb-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              setShowAddPosition((v) => !v);
              setPosError(null);
            }}
            className="self-start rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-[var(--terminal-muted)] transition-colors hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--terminal-accent)]"
          >
            {showAddPosition ? "Cancel" : "Add position"}
          </button>
          {showAddPosition ? (
            <form
              onSubmit={handleSubmitPosition}
              className="flex max-w-md flex-col gap-2 rounded border border-[var(--terminal-border)] bg-[var(--terminal-surface)] p-3"
            >
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-wide text-[var(--terminal-muted)]">
                  Quantity
                  <input
                    type="text"
                    inputMode="decimal"
                    value={posQty}
                    onChange={(e) => setPosQty(e.target.value)}
                    placeholder="e.g. 10 or -5"
                    className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2 py-1 font-mono text-xs text-[var(--terminal-text)]"
                  />
                </label>
                <label className="flex flex-col gap-1 font-mono text-[10px] uppercase tracking-wide text-[var(--terminal-muted)]">
                  Avg price
                  <input
                    type="text"
                    inputMode="decimal"
                    value={posAvg}
                    onChange={(e) => setPosAvg(e.target.value)}
                    placeholder="Entry"
                    className="rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-2 py-1 font-mono text-xs text-[var(--terminal-text)]"
                  />
                </label>
              </div>
              {posError ? (
                <p className="font-mono text-[11px] text-red-400">{posError}</p>
              ) : null}
              <button
                type="submit"
                className="self-start rounded border border-[var(--terminal-accent)] bg-[var(--terminal-bg)] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-[var(--terminal-accent)] hover:bg-[var(--terminal-surface)]"
              >
                Save position
              </button>
            </form>
          ) : null}
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--terminal-muted)]">
          Chart
        </h2>
        <div className="flex flex-wrap items-end gap-3">
          <CompareControls primarySymbol={symbol} />
          <DrawingToolbar
            activeTool={activeDrawingTool}
            onActiveToolChange={setActiveDrawingTool}
            selectedDrawingId={selectedDrawingId}
            onDeleteSelected={handleDeleteSelectedDrawing}
          />
          <TimeframeSelector value={timeframe} onChange={setTimeframe} />
        </div>
      </div>
      <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          <ChartPanel
            primarySymbol={asset.symbol}
            ohlc={ohlc}
            showSma={showSma}
            showEma={showEma}
            showRsi={showRsi}
            smaData={smaData}
            emaData={emaData}
            rsiData={rsiData}
            compareOverlays={compareOverlays}
            alertPriceLines={alertPriceLines}
            drawings={drawingsForSymbol}
            activeTool={activeDrawingTool}
            selectedDrawingId={selectedDrawingId}
            onSelectDrawing={setSelectedDrawingId}
            onCommitDrawingPoints={handleCommitDrawingPoints}
            onAddDrawing={handleAddDrawing}
          />
        </div>
        <div className="w-full shrink-0 lg:sticky lg:top-4 lg:w-[min(100%,300px)] lg:self-start">
          <OrderBookPanel
            symbol={symUpper}
            lastPrice={displayLastForWidgets}
            isEquity={displayType === "stock"}
          />
          <TradesTapePanel
            symbol={symUpper}
            lastPrice={displayLastForWidgets}
            isEquity={displayType === "stock"}
          />
        </div>
      </div>
      <AlertsPanel symbol={symbol} currentPrice={displayLastForWidgets} />
      <IndicatorsPanel
        ohlc={ohlc}
        showSma={showSma}
        setShowSma={setShowSma}
        showEma={showEma}
        setShowEma={setShowEma}
        showRsi={showRsi}
        setShowRsi={setShowRsi}
      />
      <FundamentalsPanel
        fundamentals={mergedFundamentals}
        description={description}
        dataUnavailable={fundamentalsDataUnavailable}
        classification={{ sector: asset.sector, industry: asset.industry }}
      />
      <ValuationPanel
        valuation={toValuationMetrics(mergedFundamentals)}
        dataUnavailable={fundamentalsDataUnavailable}
      />
      <NewsPanel assetName={displayName} />
    </div>
  );
}
