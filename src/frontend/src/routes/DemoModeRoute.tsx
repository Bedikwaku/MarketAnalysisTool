import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";

import { ApiClient, ApiClientError } from "../api/client";
import type {
  DemoMarketFillMethod,
  DemoMarketField,
  DemoMarketRange,
  DemoMarketSeriesItem,
} from "../api/types";
import {
  getAllSymbolColors,
  getSymbolColor,
  setSymbolColor,
} from "../utils/colorPersistence";

type DemoModeRouteProps = {
  apiClient: ApiClient;
};

type AssetOption = {
  symbol: string;
  label: string;
};

type ChartType = "candlestick" | "line" | "bar";

type Point2D = {
  x: number;
  y: number;
};

type ChartPoint = Point2D & {
  date: string;
  value: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  yOpen: number;
  yHigh: number;
  yLow: number;
  yClose: number;
  volumeY: number | null;
};

type SlotSeries = {
  symbol: string;
  displayName: string;
  renderMode?: "line" | "bar" | "candlestick";
  barColorMode?: "candle" | "series";
  points: Array<{
    date: string;
    value: number | null;
    open?: number | null;
    high?: number | null;
    low?: number | null;
    close?: number | null;
    volume?: number | null;
  }>;
};

type SlotChartSeries = {
  symbol: string;
  displayName: string;
  points: ChartPoint[];
  color: string;
  renderMode?: "line" | "bar" | "candlestick";
  barColorMode?: "candle" | "series";
  barBand?: {
    top: number;
    height: number;
    min: number;
    max: number;
  };
};

type SlotChartData = {
  dates: string[];
  xByDate: Array<{ date: string; x: number }>;
  xTicks: Array<{ date: string; x: number; label: string }>;
  perSeries: SlotChartSeries[];
  yTicks: Array<{ value: number; y: number; label: string }>;
  priceRegion: {
    top: number;
    height: number;
  };
  volumeBands: Array<{ top: number; height: number }>;
};

type HoverSnapshot = {
  x: number;
  date: string;
  points: Array<{
    symbol: string;
    displayName: string;
    color: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }>;
};

const RANGE_PRESETS: DemoMarketRange[] = [
  "1M",
  "3M",
  "6M",
  "1Y",
  "3Y",
  "5Y",
  "ALL",
];
const FIELDS: DemoMarketField[] = ["open", "close", "volume"];
const DEMO_ASSETS: AssetOption[] = [
  { symbol: "GC=F", label: "Gold" },
  { symbol: "^TNX", label: "US 10Y Treasury Yield" },
  { symbol: "SPY", label: "SPY" },
  { symbol: "BZ=F", label: "Brent Oil Futures" },
  { symbol: "CL=F", label: "WTI Oil Futures" },
  { symbol: "^FCHI", label: "FTSE 40 (CAC 40 proxy)" },
  { symbol: "EURUSD=X", label: "EUR/USD" },
  { symbol: "BTC-USD", label: "Bitcoin" },
];

const SVG_WIDTH = 980;
const SVG_HEIGHT = 500;
const PADDING = { right: 24, bottom: 28, left: 72 };
const MAIN_PLOT = { top: 24, height: SVG_HEIGHT - 24 - PADDING.bottom };

export function DemoModeRoute({ apiClient }: DemoModeRouteProps) {
  const [chartLayout, setChartLayout] = useState<1 | 2 | 4>(2);
  const [slotExpressions, setSlotExpressions] = useState<string[][]>([[], []]);
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [slotQuery, setSlotQuery] = useState("");
  const [slotPickerOpen, setSlotPickerOpen] = useState(false);
  const [rowSplit, setRowSplit] = useState(0.6);
  const [colSplit, setColSplit] = useState(0.5);
  const [dragAxis, setDragAxis] = useState<"row" | "col" | "both" | null>(null);
  const [gridMouse, setGridMouse] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [assetQuery, setAssetQuery] = useState("");
  const [assetPickerOpen, setAssetPickerOpen] = useState(false);
  const [field, setField] = useState<DemoMarketField>("close");
  const [fillMethod, setFillMethod] =
    useState<DemoMarketFillMethod>("backfill");
  const [range, setRange] = useState<DemoMarketRange>("1Y");
  const [chartType, setChartType] = useState<ChartType>("candlestick");
  const [controlsHidden, setControlsHidden] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [colorMap, setColorMap] = useState<Record<string, string>>(() =>
    getAllSymbolColors(),
  );
  const [hoverState, setHoverState] = useState<{
    slot: number;
    data: HoverSnapshot;
  } | null>(null);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const [hiddenSymbols, setHiddenSymbols] = useState<Set<string>>(new Set());
  const [series, setSeries] = useState<DemoMarketSeriesItem[]>([]);
  const [warnings, setWarnings] = useState<
    Array<{ symbol: string; code: string; message: string }>
  >([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSlotExpressions((current) => {
      if (current.length === chartLayout) {
        return current;
      }
      if (current.length > chartLayout) {
        return current.slice(0, chartLayout);
      }
      return [...current, ...Array(chartLayout - current.length).fill([])];
    });
  }, [chartLayout]);

  useEffect(() => {
    if (!dragAxis) {
      return;
    }
    function handleMove(event: MouseEvent) {
      if (!gridRef.current) {
        return;
      }
      const rect = gridRef.current.getBoundingClientRect();
      if (dragAxis === "row" || dragAxis === "both") {
        const ratio = (event.clientY - rect.top) / rect.height;
        setRowSplit(Math.min(0.85, Math.max(0.15, ratio)));
      }
      if (dragAxis === "col" || dragAxis === "both") {
        const ratio = (event.clientX - rect.left) / rect.width;
        setColSplit(Math.min(0.85, Math.max(0.15, ratio)));
      }
    }

    function handleUp() {
      setDragAxis(null);
    }

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [dragAxis]);

  useEffect(() => {
    if (!fullscreen && controlsHidden) {
      setControlsHidden(false);
    }
  }, [controlsHidden, fullscreen]);

  const assetSuggestions = useMemo(() => {
    if (!assetPickerOpen) {
      return [] as AssetOption[];
    }
    const normalizedQuery = assetQuery.trim().toLowerCase();
    if (!normalizedQuery) {
      return DEMO_ASSETS;
    }
    return DEMO_ASSETS.filter((asset) => {
      const symbolMatch = asset.symbol.toLowerCase().includes(normalizedQuery);
      const labelMatch = asset.label.toLowerCase().includes(normalizedQuery);
      return symbolMatch || labelMatch;
    });
  }, [assetPickerOpen, assetQuery]);

  const slotSuggestions = useMemo(() => {
    if (!slotPickerOpen) {
      return [] as AssetOption[];
    }
    const normalizedQuery = slotQuery.trim().toLowerCase();
    if (!normalizedQuery) {
      return DEMO_ASSETS;
    }
    return DEMO_ASSETS.filter((asset) => {
      const symbolMatch = asset.symbol.toLowerCase().includes(normalizedQuery);
      const labelMatch = asset.label.toLowerCase().includes(normalizedQuery);
      return symbolMatch || labelMatch;
    });
  }, [slotPickerOpen, slotQuery]);

  const baseSymbols = useMemo(
    () => extractSymbols(slotExpressions),
    [slotExpressions],
  );

  useEffect(() => {
    let canceled = false;
    async function loadBaseSeries() {
      if (!baseSymbols.length) {
        setSeries([]);
        setWarnings([]);
        setErrorMessage("");
        return;
      }

      setLoading(true);
      setErrorMessage("");
      try {
        const response = await apiClient.demo.marketSeries({
          symbols: baseSymbols,
          field,
          fillMethod,
          range,
          interval: "1d",
        });
        if (!canceled) {
          setSeries(response.series);
          setWarnings(response.warnings);
        }
      } catch (error) {
        if (!canceled) {
          setSeries([]);
          setWarnings([]);
          setErrorMessage(toErrorMessage(error));
        }
      } finally {
        if (!canceled) {
          setLoading(false);
        }
      }
    }

    void loadBaseSeries();

    return () => {
      canceled = true;
    };
  }, [apiClient.demo, baseSymbols, field, fillMethod, range]);

  const seriesMap = useMemo(() => {
    const map = new Map<string, DemoMarketSeriesItem>();
    for (const item of series) {
      map.set(item.symbol, item);
    }
    return map;
  }, [series]);

  const slotSeriesList = useMemo(
    () =>
      slotExpressions.map((expressions) =>
        expressions.flatMap((expression) =>
          buildExpressionSeries(expression, seriesMap, range, field),
        ),
      ),
    [field, range, seriesMap, slotExpressions],
  );

  const baseSymbolSet = useMemo(() => new Set(baseSymbols), [baseSymbols]);

  const slotChartData = useMemo(
    () =>
      slotSeriesList.map((slotSeries) =>
        buildChartData(slotSeries, {
          range,
          field,
          colorMap,
          hiddenSymbols,
        }),
      ),
    [colorMap, field, hiddenSymbols, range, slotSeriesList],
  );

  const dividerState = useMemo(() => {
    if (!gridRef.current || !gridMouse) {
      return {
        rowOpacity: 0,
        colOpacity: 0,
        intersectionOpacity: 0,
        nearRow: false,
        nearCol: false,
        nearIntersection: false,
      };
    }
    const rect = gridRef.current.getBoundingClientRect();
    const rowY = rect.height * rowSplit;
    const colX = rect.width * colSplit;
    const rowDist = Math.abs(gridMouse.y - rowY);
    const colDist = Math.abs(gridMouse.x - colX);
    const intersectionDist = Math.hypot(colDist, rowDist);

    const nearRow = rowDist <= 12;
    const nearCol = colDist <= 12;
    const nearIntersection = rowDist <= 12 && colDist <= 12;
    const rowOpacity = nearRow ? 1 : calcDividerOpacity(rowDist);
    const colOpacity = nearCol ? 1 : calcDividerOpacity(colDist);
    const intersectionOpacity = nearIntersection
      ? 1
      : calcDividerOpacity(intersectionDist);

    return {
      rowOpacity,
      colOpacity,
      intersectionOpacity,
      nearRow,
      nearCol,
      nearIntersection,
    };
  }, [colSplit, gridMouse, rowSplit]);

  const showChart = !errorMessage;
  const showStatusRow = loading || Boolean(errorMessage);

  function assignExpression(expression: string, slotIndex?: number) {
    setSlotExpressions((current) => {
      const next = current.map((item) => [...item]);
      const firstEmpty = current.findIndex((item) => item.length === 0);
      const resolved = slotIndex ?? (firstEmpty === -1 ? 0 : firstEmpty);
      const existing = next[resolved] ?? [];
      if (!existing.includes(expression)) {
        next[resolved] = [...existing, expression];
      }
      return next;
    });
    setActiveSlot(null);
    setSlotPickerOpen(false);
    setSlotQuery("");
  }

  function toggleLegendSymbol(symbol: string) {
    setHiddenSymbols((current) => {
      const copy = new Set(current);
      if (copy.has(symbol)) {
        copy.delete(symbol);
      } else {
        copy.add(symbol);
      }
      return copy;
    });
  }

  function updateSymbolColor(symbol: string, color: string) {
    setSymbolColor(symbol, color);
    setColorMap((current) => ({ ...current, [symbol]: color }));
  }

  function handleChartPointerMove(
    event: MouseEvent<SVGSVGElement>,
    slotIndex: number,
    data: SlotChartData,
  ) {
    if (!data.xByDate.length) {
      setHoverState(null);
      setHoverDate(null);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) {
      return;
    }

    const pointerX = ((event.clientX - rect.left) / rect.width) * SVG_WIDTH;
    let nearest = data.xByDate[0];
    for (const item of data.xByDate) {
      if (Math.abs(item.x - pointerX) < Math.abs(nearest.x - pointerX)) {
        nearest = item;
      }
    }

    const points = data.perSeries
      .map((item) => {
        const point = item.points.find(
          (candidate) => candidate.date === nearest.date,
        );
        if (!point) {
          return null;
        }

        return {
          symbol: item.symbol,
          displayName: item.displayName,
          color: item.color,
          open: point.open,
          high: point.high,
          low: point.low,
          close: point.close,
          volume: point.volume,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    setHoverDate(nearest.date);

    if (!points.length) {
      setHoverState(null);
      return;
    }

    setHoverState({
      slot: slotIndex,
      data: {
        x: nearest.x,
        date: nearest.date,
        points,
      },
    });
  }

  return (
    <section id="demo-market-panel" className="panel demo-panel">
      <h2>Demo Mode</h2>
      <p className="muted">
        Quick multi-asset charting for daily historical data. Choose one or more
        instruments, then adjust field, range, and chart type with instant
        updates.
      </p>

      <div
        id="demo-market-layout"
        className={`demo-layout${controlsHidden ? " controls-hidden" : ""}${fullscreen ? " fullscreen" : ""}`}
      >
        <aside
          id="demo-market-controls"
          className="demo-console"
          aria-label="Demo mode controls"
        >
          <h3>Assets</h3>
          <div className="asset-picker">
            <label
              className="asset-picker-label"
              htmlFor="demo-market-asset-input"
            >
              Find assets
            </label>
            <div className="asset-picker-input">
              <input
                id="demo-market-asset-input"
                type="text"
                value={assetQuery}
                onFocus={() => setAssetPickerOpen(true)}
                onBlur={() => setAssetPickerOpen(false)}
                onChange={(event) => setAssetQuery(event.target.value)}
                placeholder="Type a symbol or name"
                autoComplete="off"
              />
            </div>
            {assetPickerOpen ? (
              <div className="asset-picker-list" role="listbox">
                {assetSuggestions.map((asset) => (
                  <button
                    key={`suggest-${asset.symbol}`}
                    type="button"
                    className={`asset-picker-item${
                      baseSymbolSet.has(asset.symbol) ? " active" : ""
                    }`}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      assignExpression(asset.symbol, activeSlot ?? undefined);
                      setAssetQuery("");
                    }}
                  >
                    <span>{asset.label}</span>
                    <span className="muted asset-symbol">{asset.symbol}</span>
                  </button>
                ))}
                {!assetSuggestions.length ? (
                  <div className="muted asset-empty-state">
                    No matching assets.
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className="asset-chip-row" aria-label="Asset selector">
            {DEMO_ASSETS.map((asset) => (
              <button
                id={`demo-market-quick-${asset.symbol.replace(/[^a-zA-Z0-9_-]/g, "-")}`}
                key={asset.symbol}
                type="button"
                className={`chip${baseSymbolSet.has(asset.symbol) ? " active" : ""}`}
                onClick={() =>
                  assignExpression(asset.symbol, activeSlot ?? undefined)
                }
              >
                {asset.label}
              </button>
            ))}
          </div>

          <h3>Field</h3>
          <div
            id="demo-market-field-select"
            className="chip-group"
            role="group"
            aria-label="Field selector"
          >
            {FIELDS.map((item) => (
              <button
                id={`demo-market-field-${item}`}
                key={item}
                type="button"
                className={`chip${field === item ? " active" : ""}`}
                onClick={() => setField(item)}
              >
                {item.toUpperCase()}
              </button>
            ))}
          </div>

          <h3>Range</h3>
          <div
            id="demo-market-range-select"
            className="chip-group"
            role="group"
            aria-label="Range selector"
          >
            {RANGE_PRESETS.map((preset) => (
              <button
                id={`demo-market-range-${preset}`}
                key={preset}
                type="button"
                className={`chip${range === preset ? " active" : ""}`}
                onClick={() => setRange(preset)}
              >
                {preset}
              </button>
            ))}
          </div>

          <h3>Gap Fill</h3>
          <div
            id="demo-market-fill-method-select"
            className="chip-group"
            role="group"
            aria-label="Gap fill method"
          >
            <button
              id="demo-market-fill-backfill"
              type="button"
              className={`chip${fillMethod === "backfill" ? " active" : ""}`}
              onClick={() => setFillMethod("backfill")}
            >
              Backfill
            </button>
            <button
              id="demo-market-fill-forward-fill"
              type="button"
              className={`chip${fillMethod === "forward_fill" ? " active" : ""}`}
              onClick={() => setFillMethod("forward_fill")}
            >
              Forward Fill
            </button>
            <button
              id="demo-market-fill-midpoint"
              type="button"
              className={`chip${fillMethod === "midpoint" ? " active" : ""}`}
              onClick={() => setFillMethod("midpoint")}
            >
              Midpoint
            </button>
          </div>

          <div
            id="demo-market-interval-select"
            className="muted"
            aria-live="polite"
          >
            Interval: 1d
          </div>

          <h3>Chart Type</h3>
          <div
            id="demo-market-chart-type-select"
            className="chip-group"
            role="group"
            aria-label="Chart type selector"
          >
            <button
              id="demo-market-chart-type-candlestick"
              type="button"
              className={`chip${chartType === "candlestick" ? " active" : ""}`}
              onClick={() => setChartType("candlestick")}
            >
              Candles
            </button>
            <button
              id="demo-market-chart-type-line"
              type="button"
              className={`chip${chartType === "line" ? " active" : ""}`}
              onClick={() => setChartType("line")}
            >
              Line
            </button>
            <button
              id="demo-market-chart-type-bar"
              type="button"
              className={`chip${chartType === "bar" ? " active" : ""}`}
              onClick={() => setChartType("bar")}
            >
              Bar
            </button>
          </div>
        </aside>

        <button
          id="demo-market-shelf-toggle"
          type="button"
          className={`shelf-toggle${controlsHidden ? " is-collapsed" : ""}${fullscreen ? " is-fullscreen" : " is-locked"}`}
          onClick={() => {
            if (fullscreen) {
              setControlsHidden((current) => !current);
            }
          }}
          aria-label={
            controlsHidden ? "Show assets shelf" : "Hide assets shelf"
          }
          aria-disabled={!fullscreen}
          disabled={!fullscreen}
        >
          {controlsHidden ? "Show Shelf" : "Hide Shelf"}
        </button>

        <div id="demo-market-chart-area" className="demo-chart-area">
          <div className="demo-chart-toolbar">
            <div className="toolbar-actions">
              <button
                id="demo-market-toggle-fullscreen"
                type="button"
                className="chip chip--sm"
                onClick={() => setFullscreen((current) => !current)}
              >
                {fullscreen ? "Exit Fullscreen" : "Fullscreen Chart"}
              </button>
              <div
                className="layout-toggle"
                role="group"
                aria-label="Chart layout"
              >
                {[1, 2, 4].map((count) => (
                  <button
                    key={`layout-${count}`}
                    type="button"
                    className={`chip chip--sm${chartLayout === count ? " active" : ""}`}
                    onClick={() => setChartLayout(count as 1 | 2 | 4)}
                  >
                    {count}
                  </button>
                ))}
                <button
                  id="demo-market-layout-even"
                  type="button"
                  className="chip chip--sm"
                  onClick={() => {
                    setRowSplit(0.5);
                    setColSplit(0.5);
                  }}
                  disabled={chartLayout === 1}
                  aria-label="Equalize subplot sizes"
                >
                  Even
                </button>
              </div>
            </div>
          </div>

          {showStatusRow ? (
            <div
              id="demo-market-loading-state"
              className="demo-status-row"
              role="status"
              aria-live="polite"
            >
              {loading ? (
                <span id="demo-market-loading-text">Loading chart data...</span>
              ) : null}
              {!loading && !errorMessage && !baseSymbols.length ? (
                <span>Add a chart expression to start plotting.</span>
              ) : null}
              {!loading &&
              !errorMessage &&
              baseSymbols.length > 0 &&
              !series.length ? (
                <span>No series available for selected controls.</span>
              ) : null}
            </div>
          ) : null}

          {errorMessage ? (
            <div id="demo-market-error-state" className="error-box">
              {errorMessage}
            </div>
          ) : null}

          {showChart ? (
            <div
              id="demo-market-chart"
              ref={gridRef}
              className={`chart-grid layout-${chartLayout}`}
              onMouseMove={(event) => {
                if (!gridRef.current) {
                  return;
                }
                const rect = gridRef.current.getBoundingClientRect();
                setGridMouse({
                  x: event.clientX - rect.left,
                  y: event.clientY - rect.top,
                });
              }}
              onMouseLeave={() => setGridMouse(null)}
              style={
                {
                  "--row-split": `${rowSplit * 100}%`,
                  "--col-split": `${colSplit * 100}%`,
                } as React.CSSProperties
              }
            >
              {slotExpressions.map((expressions, slotIndex) => {
                const slotData = slotChartData[slotIndex];
                const slotSeries = slotSeriesList[slotIndex];
                const hasExpression = expressions.length > 0;
                const slotLabel = expressions.join(" · ");
                const priceSeriesCount = slotData.perSeries.filter(
                  (item) => item.renderMode !== "bar",
                ).length;
                const volumeSeriesCount = slotData.perSeries.filter(
                  (item) => item.renderMode === "bar",
                ).length;
                return (
                  <div
                    key={`slot-${slotIndex}`}
                    className={`chart-slot${hasExpression ? "" : " is-empty"}`}
                  >
                    {hasExpression ? (
                      <div className="chart-frame">
                        <div
                          id={`demo-market-slot-label-${slotIndex}`}
                          className="chart-slot-label"
                        >
                          {slotLabel}
                        </div>
                        <div
                          id={`demo-market-slot-legend-${slotIndex}`}
                          className="legend legend--compact chart-slot-legend"
                          role="group"
                          aria-label="Series legend"
                        >
                          {slotSeries.map((item) => {
                            const hidden = hiddenSymbols.has(item.symbol);
                            const color = getSymbolColor(item.symbol);
                            return (
                              <button
                                id={`demo-market-slot-${slotIndex}-legend-item-${item.symbol.replace(/[^a-zA-Z0-9_-]/g, "-")}`}
                                key={`slot-legend-${slotIndex}-${item.symbol}`}
                                type="button"
                                className={`legend-item${hidden ? " hidden" : ""}`}
                                onClick={() => toggleLegendSymbol(item.symbol)}
                                aria-pressed={!hidden}
                              >
                                <input
                                  className="legend-color-input"
                                  type="color"
                                  value={color}
                                  aria-label={`Set ${item.symbol} color`}
                                  onClick={(event) => event.stopPropagation()}
                                  onChange={(event) =>
                                    updateSymbolColor(
                                      item.symbol,
                                      event.target.value,
                                    )
                                  }
                                />
                                {item.displayName} ({item.symbol})
                              </button>
                            );
                          })}
                          <button
                            id={`demo-market-slot-${slotIndex}-legend-add`}
                            type="button"
                            className="legend-item legend-item-add"
                            onClick={() => {
                              setActiveSlot(slotIndex);
                              setSlotPickerOpen(true);
                              setSlotQuery("");
                            }}
                            aria-label="Add another series"
                          >
                            +
                          </button>
                        </div>
                        <svg
                          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                          preserveAspectRatio="none"
                          role="img"
                          aria-label="Demo market chart"
                          onMouseMove={(event) =>
                            handleChartPointerMove(event, slotIndex, slotData)
                          }
                          onMouseLeave={() => {
                            setHoverState(null);
                            setHoverDate(null);
                          }}
                        >
                          <rect
                            x={PADDING.left}
                            y={slotData.priceRegion.top}
                            width={SVG_WIDTH - PADDING.left - PADDING.right}
                            height={slotData.priceRegion.height}
                            fill="rgba(255,255,255,0.65)"
                            stroke="rgba(19,32,49,0.2)"
                          />
                          {slotData.volumeBands.map((band, index) => (
                            <g key={`volume-band-${slotIndex}-${index}`}>
                              <rect
                                x={PADDING.left}
                                y={band.top}
                                width={SVG_WIDTH - PADDING.left - PADDING.right}
                                height={band.height}
                                fill="rgba(255,255,255,0.65)"
                                stroke="rgba(19,32,49,0.2)"
                              />
                              {index > 0 ? (
                                <line
                                  x1={PADDING.left}
                                  x2={SVG_WIDTH - PADDING.right}
                                  y1={band.top}
                                  y2={band.top}
                                  stroke="rgba(19,32,49,0.12)"
                                  strokeDasharray="4 4"
                                />
                              ) : null}
                            </g>
                          ))}

                          {slotData.yTicks.map((tick) => (
                            <g key={tick.value}>
                              <line
                                x1={PADDING.left}
                                x2={SVG_WIDTH - PADDING.right}
                                y1={tick.y}
                                y2={tick.y}
                                stroke="rgba(19,32,49,0.12)"
                                strokeDasharray="4 4"
                              />
                              <text
                                x={PADDING.left - 8}
                                y={tick.y + 4}
                                textAnchor="end"
                                className="axis-label"
                              >
                                {tick.label}
                              </text>
                            </g>
                          ))}

                          {slotData.xTicks.map((tick, index) => (
                            <text
                              key={`x-tick-${slotIndex}-${tick.date}-${index}`}
                              x={tick.x}
                              y={SVG_HEIGHT - 12}
                              textAnchor={
                                index === 0
                                  ? "start"
                                  : index === slotData.xTicks.length - 1
                                    ? "end"
                                    : "middle"
                              }
                              className="axis-label"
                            >
                              {tick.label}
                            </text>
                          ))}

                          {slotData.perSeries
                            .filter(
                              (item) =>
                                chartType === "candlestick" &&
                                priceSeriesCount === 1 &&
                                (item.renderMode ?? chartType) ===
                                  "candlestick",
                            )
                            .map((item, seriesIndex) => {
                              if (!item.points.length) {
                                return null;
                              }
                              const visibleCount = Math.max(
                                priceSeriesCount,
                                1,
                              );
                              const dateBand =
                                (SVG_WIDTH - PADDING.left - PADDING.right) /
                                Math.max(slotData.dates.length, 1);
                              const candleWidth = Math.max(
                                2,
                                Math.min(6, (dateBand - 1) / visibleCount),
                              );
                              const groupWidth = candleWidth * visibleCount;
                              return item.points.map((point, pointIndex) => {
                                const x =
                                  point.x -
                                  groupWidth / 2 +
                                  seriesIndex * candleWidth;
                                const bodyTop = Math.min(
                                  point.yOpen,
                                  point.yClose,
                                );
                                const bodyHeight = Math.max(
                                  Math.abs(point.yClose - point.yOpen),
                                  1,
                                );
                                const candleColor =
                                  point.close > point.open
                                    ? "#1f8a5c"
                                    : point.close < point.open
                                      ? "#c43d3d"
                                      : "#7c8795";
                                return (
                                  <g
                                    key={`candlestick-${item.symbol}-${pointIndex}`}
                                  >
                                    <line
                                      x1={x + candleWidth / 2}
                                      x2={x + candleWidth / 2}
                                      y1={point.yHigh}
                                      y2={point.yLow}
                                      stroke={candleColor}
                                      strokeWidth="1"
                                    />
                                    <rect
                                      x={x}
                                      y={bodyTop}
                                      width={Math.max(candleWidth - 1, 2)}
                                      height={bodyHeight}
                                      fill={candleColor}
                                      opacity="0.75"
                                    />
                                  </g>
                                );
                              });
                            })}

                          {slotData.perSeries
                            .filter(
                              (item) =>
                                (item.renderMode ?? chartType) === "line" ||
                                (chartType === "candlestick" &&
                                  priceSeriesCount > 1 &&
                                  item.renderMode === undefined),
                            )
                            .map((item) => {
                              if (item.points.length < 2) {
                                return null;
                              }
                              return (
                                <polyline
                                  key={item.symbol}
                                  fill="none"
                                  stroke={item.color}
                                  strokeWidth="2"
                                  points={item.points
                                    .map((point) => `${point.x},${point.y}`)
                                    .join(" ")}
                                />
                              );
                            })}

                          {slotData.perSeries
                            .filter(
                              (item) =>
                                (item.renderMode ?? chartType) === "bar",
                            )
                            .map((item, seriesIndex) => {
                              if (!item.points.length) {
                                return null;
                              }
                              const isVolumeBar = item.renderMode === "bar";
                              if (isVolumeBar && !item.barBand) {
                                return null;
                              }
                              const visibleCount = Math.max(
                                isVolumeBar
                                  ? volumeSeriesCount
                                  : priceSeriesCount,
                                1,
                              );
                              const dateBand =
                                (SVG_WIDTH - PADDING.left - PADDING.right) /
                                Math.max(slotData.dates.length, 1);
                              const barWidth = Math.max(
                                4,
                                Math.min(14, (dateBand - 1) / visibleCount),
                              );
                              const groupWidth = barWidth * visibleCount;
                              const bandTop = item.barBand?.top ?? 0;
                              const bandHeight = item.barBand?.height ?? 0;
                              const bandMin = item.barBand?.min ?? 0;
                              const bandMax = item.barBand?.max ?? 1;
                              const bandToY = (value: number): number => {
                                const ratio =
                                  bandMax === bandMin
                                    ? 0.5
                                    : (value - bandMin) / (bandMax - bandMin);
                                return (
                                  bandTop + bandHeight - ratio * bandHeight
                                );
                              };
                              return item.points.map((point, pointIndex) => {
                                const x =
                                  point.x -
                                  groupWidth / 2 +
                                  seriesIndex * barWidth;
                                const y = isVolumeBar
                                  ? bandToY(point.value)
                                  : point.y;
                                const yBase = isVolumeBar
                                  ? bandTop + bandHeight
                                  : slotData.priceRegion.top +
                                    slotData.priceRegion.height;
                                const candleColor =
                                  point.close > point.open
                                    ? "#1f8a5c"
                                    : point.close < point.open
                                      ? "#c43d3d"
                                      : "#7c8795";
                                const fillColor =
                                  item.barColorMode === "candle"
                                    ? candleColor
                                    : item.color;
                                return (
                                  <rect
                                    key={`${item.symbol}-${pointIndex}`}
                                    x={x}
                                    width={barWidth}
                                    y={Math.min(y, yBase)}
                                    height={Math.max(yBase - y, 1)}
                                    fill={fillColor}
                                    opacity="0.8"
                                  />
                                );
                              });
                            })}

                          {hoverDate ? (
                            <line
                              x1={
                                slotData.xByDate.find(
                                  (item) => item.date === hoverDate,
                                )?.x ??
                                hoverState?.data.x ??
                                0
                              }
                              x2={
                                slotData.xByDate.find(
                                  (item) => item.date === hoverDate,
                                )?.x ??
                                hoverState?.data.x ??
                                0
                              }
                              y1={slotData.priceRegion.top}
                              y2={
                                slotData.priceRegion.top +
                                slotData.priceRegion.height
                              }
                              stroke="rgba(19,32,49,0.5)"
                              strokeDasharray="5 4"
                            />
                          ) : null}
                        </svg>

                        {hoverState?.slot === slotIndex ? (
                          <aside
                            className="chart-tooltip"
                            style={{
                              left: `${Math.max(
                                8,
                                Math.min(
                                  (hoverState.data.x / SVG_WIDTH) * 100,
                                  86,
                                ),
                              )}%`,
                            }}
                          >
                            <div className="chart-tooltip-date">
                              {hoverState.data.date}
                            </div>
                            {hoverState.data.points.map((item) => (
                              <div
                                key={`${hoverState.data.date}-${item.symbol}`}
                                className="chart-tooltip-row"
                              >
                                <span
                                  className="chart-tooltip-symbol"
                                  style={{ color: item.color }}
                                >
                                  {item.displayName} ({item.symbol})
                                </span>
                                <span>O {item.open.toFixed(2)}</span>
                                <span>H {item.high.toFixed(2)}</span>
                                <span>L {item.low.toFixed(2)}</span>
                                <span>C {item.close.toFixed(2)}</span>
                                <span>V {item.volume.toLocaleString()}</span>
                              </div>
                            ))}
                          </aside>
                        ) : null}
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="chart-slot-add"
                        onClick={() => {
                          setActiveSlot(slotIndex);
                          setSlotPickerOpen(true);
                          setSlotQuery("");
                        }}
                      >
                        +
                      </button>
                    )}

                    {activeSlot === slotIndex && slotPickerOpen ? (
                      <div className="slot-picker">
                        <input
                          type="text"
                          value={slotQuery}
                          onChange={(event) => setSlotQuery(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              const value = slotQuery.trim();
                              if (value.length) {
                                assignExpression(value, slotIndex);
                              }
                            }
                          }}
                          placeholder="Type symbol or function"
                          autoFocus
                        />
                        <div className="slot-picker-list" role="listbox">
                          {slotSuggestions.map((asset) => (
                            <button
                              key={`slot-${slotIndex}-${asset.symbol}`}
                              type="button"
                              className="slot-picker-item"
                              onMouseDown={(event) => {
                                event.preventDefault();
                                assignExpression(asset.symbol, slotIndex);
                              }}
                            >
                              <span>{asset.label}</span>
                              <span className="muted asset-symbol">
                                {asset.symbol}
                              </span>
                            </button>
                          ))}
                          {!slotSuggestions.length ? (
                            <div className="muted asset-empty-state">
                              No matching assets.
                            </div>
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}

              {chartLayout >= 2 ? (
                <div
                  className="grid-divider horizontal"
                  style={{ opacity: dividerState.rowOpacity }}
                  onMouseDown={() =>
                    setDragAxis(dividerState.nearIntersection ? "both" : "row")
                  }
                />
              ) : null}
              {chartLayout === 4 ? (
                <div
                  className="grid-divider vertical"
                  style={{ opacity: dividerState.colOpacity }}
                  onMouseDown={() =>
                    setDragAxis(dividerState.nearIntersection ? "both" : "col")
                  }
                />
              ) : null}
              {chartLayout === 4 ? (
                <div
                  className="grid-divider intersection"
                  style={{ opacity: dividerState.intersectionOpacity }}
                  onMouseDown={() => setDragAxis("both")}
                />
              ) : null}
            </div>
          ) : null}

          {warnings.length ? (
            <section
              id="demo-market-warnings"
              className="warning-box"
              aria-label="Data warnings"
            >
              <h3>Data Notices</h3>
              <ul>
                {warnings.map((warning, index) => (
                  <li
                    id={`demo-market-warning-${index}`}
                    key={`${warning.symbol}-${warning.code}-${index}`}
                  >
                    <strong>{warning.symbol}</strong>: {warning.message}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function createYTicks(
  min: number,
  max: number,
  plotTop: number,
  plotHeight: number,
): Array<{ value: number; y: number; label: string }> {
  const count = 5;
  const ticks: Array<{ value: number; y: number; label: string }> = [];

  for (let index = 0; index < count; index += 1) {
    const ratio = index / (count - 1);
    const value = max - ratio * (max - min);
    const y = plotTop + ratio * plotHeight;
    ticks.push({
      value,
      y,
      label: value.toLocaleString(undefined, { maximumFractionDigits: 2 }),
    });
  }

  return ticks;
}

function buildDomain(values: number[]): { min: number; max: number } {
  if (!values.length) {
    return { min: 0, max: 1 };
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) {
    return { min: min - 1, max: max + 1 };
  }

  const padding = (max - min) * 0.08;
  return { min: min - padding, max: max + padding };
}

function buildFallbackDates(range: DemoMarketRange): string[] {
  const totalDays = rangeToDays(range);
  const today = new Date();
  const start = new Date(today);
  start.setDate(start.getDate() - totalDays);

  const dates: string[] = [];
  const cursor = new Date(start);
  while (cursor <= today) {
    dates.push(formatDate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  if (!dates.length) {
    dates.push(formatDate(today));
  }
  return dates;
}

function buildXTicks(
  dates: string[],
  stepDays: number,
  includeLast: boolean,
): string[] {
  if (!dates.length) {
    return [];
  }
  const ticks = new Set<string>();
  ticks.add(dates[0]);
  for (let index = 0; index < dates.length; index += stepDays) {
    ticks.add(dates[index]);
  }
  if (includeLast) {
    ticks.add(dates[dates.length - 1]);
  }
  return Array.from(ticks).sort((left, right) => left.localeCompare(right));
}

function formatDateLabel(
  value: string,
  range: DemoMarketRange,
  dates: string[],
): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  const totalDays = rangeToDays(range);
  const stepMs = inferStepMs(dates);
  const monthFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
  });
  const monthYearFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  });
  const dayFormatter = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
  });
  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  if (stepMs < 24 * 60 * 60 * 1000) {
    return timeFormatter.format(parsed);
  }

  if (totalDays < 30) {
    return dayFormatter.format(parsed);
  }

  if (totalDays >= 30 && totalDays < 365) {
    const isJanuary = parsed.getMonth() === 0;
    return isJanuary
      ? monthYearFormatter.format(parsed)
      : monthFormatter.format(parsed);
  }

  return monthYearFormatter.format(parsed);
}

function filterXTicks(
  ticks: Array<{ date: string; x: number; label: string }>,
  minGapPx: number,
  includeLast: boolean,
): Array<{ date: string; x: number; label: string }> {
  if (ticks.length <= 2) {
    return ticks;
  }
  const filtered: Array<{ date: string; x: number; label: string }> = [];
  let lastX = -Infinity;

  for (let index = 0; index < ticks.length; index += 1) {
    const tick = ticks[index];
    const isFirst = index === 0;
    const isLast = index === ticks.length - 1;
    if (isFirst || (includeLast && isLast) || tick.x - lastX >= minGapPx) {
      filtered.push(tick);
      lastX = tick.x;
    }
  }

  return filtered;
}

function inferStepMs(dates: string[]): number {
  if (dates.length < 2) {
    return 24 * 60 * 60 * 1000;
  }
  const first = new Date(dates[0]).getTime();
  const second = new Date(dates[1]).getTime();
  if (Number.isNaN(first) || Number.isNaN(second)) {
    return 24 * 60 * 60 * 1000;
  }
  return Math.abs(second - first);
}

function rangeToDays(range: DemoMarketRange): number {
  switch (range) {
    case "1M":
      return 30;
    case "3M":
      return 90;
    case "6M":
      return 180;
    case "1Y":
      return 365;
    case "3Y":
      return 365 * 3;
    case "5Y":
      return 365 * 5;
    case "ALL":
    default:
      return 365 * 5;
  }
}

function formatDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function calcDividerOpacity(distancePx: number): number {
  if (distancePx <= 0) {
    return 1;
  }
  if (distancePx >= 50) {
    return 0;
  }
  return Math.max(0, Math.min(1, Math.exp(-distancePx / 15)));
}

type ExpressionTerm = {
  type: "symbol" | "vol" | "sma";
  symbol: string;
  period?: number;
  unit?: string;
};

function extractSymbols(expressions: string[][]): string[] {
  const symbols = new Set<string>();
  expressions.forEach((slotExpressions) => {
    slotExpressions.forEach((expression) => {
      parseExpression(expression).forEach((term) => {
        symbols.add(term.symbol);
      });
    });
  });
  return Array.from(symbols);
}

function parseExpression(expression: string): ExpressionTerm[] {
  const trimmed = expression.trim();
  if (!trimmed) {
    return [];
  }
  const term = parseTerm(trimmed);
  return term ? [term] : [];
}

function parseTerm(term: string): ExpressionTerm | null {
  if (!term) {
    return null;
  }
  const cleaned = term.replace(/\s+/g, "");
  const smaMatch = cleaned.match(/^SMA\(([^)]+)\)$/i);
  if (smaMatch) {
    const args = smaMatch[1].split(",").map((value) => value.trim());
    const symbol = args[0];
    const period = Number(args[1]);
    const unit = args[2];
    if (!symbol || Number.isNaN(period)) {
      return null;
    }
    return { type: "sma", symbol, period, unit };
  }

  const volMatch = cleaned.match(/^VOL\(([^)]+)\)$/i);
  if (volMatch) {
    const symbol = volMatch[1].trim();
    if (!symbol) {
      return null;
    }
    return { type: "vol", symbol };
  }

  return { type: "symbol", symbol: cleaned };
}

function buildExpressionSeries(
  expression: string,
  seriesMap: Map<string, DemoMarketSeriesItem>,
  range: DemoMarketRange,
  field: DemoMarketField,
): SlotSeries[] {
  const terms = parseExpression(expression);
  if (!terms.length) {
    return [];
  }
  const series = buildTermSeries(terms[0], seriesMap, range, field);
  return series ? [series] : [];
}

function buildTermSeries(
  term: ExpressionTerm,
  seriesMap: Map<string, DemoMarketSeriesItem>,
  range: DemoMarketRange,
  field: DemoMarketField,
): SlotSeries | null {
  const base = seriesMap.get(term.symbol);
  if (!base) {
    return null;
  }
  const points = base.points
    .map((point) => {
      const close = point.close ?? point.value;
      const open = point.open ?? close;
      const high = point.high ?? close;
      const low = point.low ?? close;
      const volume = point.volume ?? null;
      if (term.type === "vol") {
        const value = typeof volume === "number" ? volume : null;
        return {
          date: point.date,
          value,
          open,
          high,
          low,
          close,
          volume,
        };
      }

      const value =
        field === "open" ? open : field === "volume" ? volume : close;
      return {
        date: point.date,
        value: typeof value === "number" ? value : null,
        open,
        high,
        low,
        close,
        volume,
      };
    })
    .filter((point) => point.value !== null);

  if (term.type === "sma") {
    const period = Math.max(1, term.period ?? 1);
    const values = points.map((point) => point.value ?? 0);
    const smaPoints = points
      .map((point, index) => {
        if (index < period - 1) {
          return null;
        }
        const slice = values.slice(index - period + 1, index + 1);
        const avg = slice.reduce((sum, value) => sum + value, 0) / period;
        return {
          date: point.date,
          value: avg,
          open: avg,
          high: avg,
          low: avg,
          close: avg,
          volume: point.volume ?? null,
        };
      })
      .filter((point): point is SlotSeries["points"][number] => point !== null);

    return {
      symbol: `SMA(${term.symbol},${period},${term.unit ?? "AUTO"})`,
      displayName: `SMA(${term.symbol},${period})`,
      renderMode: "line",
      points: smaPoints,
    };
  }

  return {
    symbol: term.symbol,
    displayName: base.display_name,
    renderMode: term.type === "vol" ? "bar" : undefined,
    barColorMode: term.type === "vol" ? "candle" : "series",
    points,
  };
}

function buildChartData(
  seriesItems: SlotSeries[],
  options: {
    range: DemoMarketRange;
    field: DemoMarketField;
    colorMap: Record<string, string>;
    hiddenSymbols: Set<string>;
  },
): SlotChartData {
  const visibleItems = seriesItems.filter(
    (item) => !options.hiddenSymbols.has(item.symbol),
  );
  const allDates = new Set<string>();
  visibleItems.forEach((item) => {
    item.points.forEach((point) => allDates.add(point.date));
  });
  const sortedDates = [...allDates].sort((left, right) =>
    left.localeCompare(right),
  );
  const baseDates = sortedDates.length
    ? sortedDates
    : buildFallbackDates(options.range);

  const values = visibleItems
    .filter((item) => item.renderMode !== "bar")
    .flatMap((item) =>
      item.points
        .map((point) => point.value)
        .filter((value): value is number => typeof value === "number"),
    );
  const yDomain = buildDomain(values);

  const dateToX = new Map<string, number>();
  const plotWidth = SVG_WIDTH - PADDING.left - PADDING.right;
  const denominator = Math.max(baseDates.length - 1, 1);
  const dateBand = plotWidth / Math.max(baseDates.length, 1);
  const inset = Math.min(dateBand / 2, plotWidth / 2);
  const usableWidth = Math.max(plotWidth - inset * 2, 0);
  baseDates.forEach((date, index) => {
    const ratio = denominator === 0 ? 0 : index / denominator;
    const x = PADDING.left + inset + ratio * usableWidth;
    dateToX.set(date, x);
  });

  const volumeSeries = visibleItems.filter((item) => item.renderMode === "bar");
  const priceSeries = visibleItems.filter((item) => item.renderMode !== "bar");
  const volumeCount = volumeSeries.length;
  const priceCount = priceSeries.length;
  const volumeBandHeight = volumeCount
    ? priceCount
      ? Math.max(48, MAIN_PLOT.height * 0.2)
      : MAIN_PLOT.height / volumeCount
    : 0;
  const volumeTotalHeight = volumeCount * volumeBandHeight;
  const priceHeight = priceCount
    ? Math.max(MAIN_PLOT.height - volumeTotalHeight, MAIN_PLOT.height * 0.5)
    : 0;
  const plotHeight = priceHeight;
  const volumeStart = MAIN_PLOT.top + priceHeight;
  const valueToY = (value: number): number => {
    const ratio = (value - yDomain.min) / (yDomain.max - yDomain.min);
    return MAIN_PLOT.top + plotHeight - ratio * plotHeight;
  };

  const perSeries = visibleItems.map((item, index) => {
    const volumeIndex = volumeSeries.findIndex(
      (series) => series.symbol === item.symbol,
    );
    const points = item.points
      .map((point) => {
        const x = dateToX.get(point.date);
        if (x === undefined || point.value === null) {
          return null;
        }
        const close = point.close ?? point.value;
        const open = point.open ?? close;
        const high = point.high ?? close;
        const low = point.low ?? close;
        const volume = point.volume ?? 0;
        const mainValue =
          item.renderMode === "bar"
            ? point.value
            : options.field === "open"
              ? open
              : options.field === "volume"
                ? volume
                : close;

        if (
          open === undefined ||
          open === null ||
          high === undefined ||
          high === null ||
          low === undefined ||
          low === null ||
          close === undefined ||
          close === null ||
          mainValue === undefined ||
          mainValue === null
        ) {
          return null;
        }
        return {
          date: point.date,
          x,
          value: mainValue,
          y: valueToY(mainValue),
          open,
          high,
          low,
          close,
          volume,
          yOpen: valueToY(open),
          yHigh: valueToY(high),
          yLow: valueToY(low),
          yClose: valueToY(close),
          volumeY: null,
        };
      })
      .filter((point): point is ChartPoint => point !== null);

    return {
      symbol: item.symbol,
      displayName: item.displayName,
      points,
      color: options.colorMap[item.symbol] ?? getSymbolColor(item.symbol),
      renderMode: item.renderMode,
      barColorMode: item.barColorMode,
      barBand:
        item.renderMode === "bar" && volumeIndex >= 0
          ? {
              top: volumeStart + volumeIndex * volumeBandHeight,
              height: volumeBandHeight,
              min: 0,
              max: Math.max(...points.map((point) => point.value ?? 0), 1),
            }
          : undefined,
    };
  });

  const minTickGapPx = 16 * 8;
  const maxTicks = Math.max(2, Math.floor(plotWidth / minTickGapPx));
  const stepDays = Math.max(1, Math.ceil(baseDates.length / maxTicks));
  const rawXTicks = buildXTicks(baseDates, stepDays, false).map((date) => ({
    date,
    x: dateToX.get(date) ?? PADDING.left,
    label: formatDateLabel(date, options.range, baseDates),
  }));
  const filteredXTicks = filterXTicks(rawXTicks, minTickGapPx, false);
  const lastDate = baseDates[baseDates.length - 1];
  const lastTick = {
    date: lastDate,
    x: dateToX.get(lastDate) ?? PADDING.left,
    label: formatDateLabel(lastDate, options.range, baseDates),
  };
  const lastFiltered = filteredXTicks[filteredXTicks.length - 1];
  const shouldAppendLast =
    !lastFiltered || Math.abs(lastTick.x - lastFiltered.x) >= minTickGapPx;
  const xTicks = shouldAppendLast
    ? [...filteredXTicks, lastTick]
    : filteredXTicks;

  return {
    dates: baseDates,
    xByDate: baseDates.map((date) => ({
      date,
      x: dateToX.get(date) ?? PADDING.left,
    })),
    xTicks,
    perSeries,
    yTicks: priceCount
      ? createYTicks(yDomain.min, yDomain.max, MAIN_PLOT.top, priceHeight)
      : [],
    priceRegion: {
      top: MAIN_PLOT.top,
      height: priceHeight,
    },
    volumeBands: volumeSeries.map((_, index) => ({
      top: volumeStart + index * volumeBandHeight,
      height: volumeBandHeight,
    })),
  };
}

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return `${error.code}: ${error.message}`;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Unable to load demo market series.";
}
