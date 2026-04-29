import { useEffect, useMemo, useState } from "react";

import { ApiClient, ApiClientError } from "../api/client";
import type {
  DemoMarketField,
  DemoMarketRange,
  DemoMarketSeriesItem,
} from "../api/types";

type DemoModeRouteProps = {
  apiClient: ApiClient;
};

type AssetOption = {
  symbol: string;
  label: string;
};

type ChartType = "line" | "bar";

type Point2D = {
  x: number;
  y: number;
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
const COLORS = [
  "#0f4c5c",
  "#e36414",
  "#2a9d8f",
  "#6a4c93",
  "#bc4749",
  "#3a86ff",
  "#588157",
  "#1d3557",
];

const ASSETS: AssetOption[] = [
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
const SVG_HEIGHT = 420;
const PADDING = { top: 24, right: 24, bottom: 48, left: 72 };

export function DemoModeRoute({ apiClient }: DemoModeRouteProps) {
  const [selectedSymbols, setSelectedSymbols] = useState<string[]>([]);
  const [field, setField] = useState<DemoMarketField>("close");
  const [range, setRange] = useState<DemoMarketRange>("1Y");
  const [chartType, setChartType] = useState<ChartType>("line");
  const [hiddenSymbols, setHiddenSymbols] = useState<Set<string>>(new Set());
  const [series, setSeries] = useState<DemoMarketSeriesItem[]>([]);
  const [warnings, setWarnings] = useState<
    Array<{ symbol: string; code: string; message: string }>
  >([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let canceled = false;

    async function loadSeries() {
      if (selectedSymbols.length === 0) {
        setSeries([]);
        setWarnings([]);
        setErrorMessage("");
        return;
      }

      setLoading(true);
      setErrorMessage("");

      try {
        const response = await apiClient.demo.marketSeries({
          symbols: selectedSymbols,
          field,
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

    void loadSeries();

    return () => {
      canceled = true;
    };
  }, [apiClient.demo, field, range, selectedSymbols]);

  const visibleSeries = useMemo(
    () => series.filter((item) => !hiddenSymbols.has(item.symbol)),
    [hiddenSymbols, series],
  );

  const yDomain = useMemo(() => {
    const values = visibleSeries.flatMap((item) =>
      item.points.map((point) => point.value),
    );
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
  }, [visibleSeries]);

  const chartData = useMemo(() => {
    const allDates = new Set<string>();
    for (const item of visibleSeries) {
      for (const point of item.points) {
        allDates.add(point.date);
      }
    }

    const sortedDates = [...allDates].sort((left, right) =>
      left.localeCompare(right),
    );
    const dateToX = new Map<string, number>();
    const plotWidth = SVG_WIDTH - PADDING.left - PADDING.right;
    const denominator = Math.max(sortedDates.length - 1, 1);

    sortedDates.forEach((date, index) => {
      const x = PADDING.left + (index / denominator) * plotWidth;
      dateToX.set(date, x);
    });

    const plotHeight = SVG_HEIGHT - PADDING.top - PADDING.bottom;
    const valueToY = (value: number): number => {
      const ratio = (value - yDomain.min) / (yDomain.max - yDomain.min);
      return SVG_HEIGHT - PADDING.bottom - ratio * plotHeight;
    };

    const perSeries = visibleSeries.map((item, index) => {
      const points: Point2D[] = item.points
        .map((point) => {
          const x = dateToX.get(point.date);
          if (x === undefined) {
            return null;
          }
          return { x, y: valueToY(point.value) };
        })
        .filter((point): point is Point2D => point !== null);

      return {
        symbol: item.symbol,
        points,
        color: COLORS[index % COLORS.length],
      };
    });

    return {
      dates: sortedDates,
      perSeries,
      yTicks: createYTicks(yDomain.min, yDomain.max),
    };
  }, [visibleSeries, yDomain.max, yDomain.min]);

  const selectedSet = useMemo(
    () => new Set(selectedSymbols),
    [selectedSymbols],
  );
  const showChart = !errorMessage && series.length > 0;
  const showStatusRow =
    loading ||
    selectedSymbols.length === 0 ||
    Boolean(errorMessage) ||
    (selectedSymbols.length > 0 && !series.length);

  function toggleSymbol(symbol: string) {
    setSelectedSymbols((current) => {
      if (current.includes(symbol)) {
        setHiddenSymbols((hidden) => {
          if (!hidden.has(symbol)) {
            return hidden;
          }
          const copy = new Set(hidden);
          copy.delete(symbol);
          return copy;
        });
        return current.filter((item) => item !== symbol);
      }
      return [...current, symbol];
    });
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

  return (
    <section id="demo-market-panel" className="panel demo-panel">
      <h2>Demo Mode</h2>
      <p className="muted">
        Quick multi-asset charting for daily historical data. Choose one or more
        instruments, then adjust field, range, and chart type with instant
        updates.
      </p>

      <div id="demo-market-layout" className="demo-layout">
        <aside
          id="demo-market-controls"
          className="demo-console"
          aria-label="Demo mode controls"
        >
          <h3>Assets</h3>
          <div
            id="demo-market-symbols-input"
            className="asset-list"
            role="group"
            aria-label="Asset selector"
          >
            {ASSETS.map((asset) => (
              <label className="asset-item" key={asset.symbol}>
                <input
                  id={`demo-market-symbol-${asset.symbol.replace(/[^a-zA-Z0-9_-]/g, "-")}`}
                  type="checkbox"
                  checked={selectedSet.has(asset.symbol)}
                  onChange={() => toggleSymbol(asset.symbol)}
                />
                <span>{asset.label}</span>
                <span className="muted asset-symbol">{asset.symbol}</span>
              </label>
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

        <div id="demo-market-chart-area" className="demo-chart-area">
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
              {!loading && selectedSymbols.length === 0 ? (
                <span>Select assets to start plotting.</span>
              ) : null}
              {!loading &&
              !errorMessage &&
              selectedSymbols.length > 0 &&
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
            <div id="demo-market-chart" className="chart-frame">
              <svg
                viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                role="img"
                aria-label="Demo market chart"
              >
                <rect
                  x={PADDING.left}
                  y={PADDING.top}
                  width={SVG_WIDTH - PADDING.left - PADDING.right}
                  height={SVG_HEIGHT - PADDING.top - PADDING.bottom}
                  fill="rgba(255,255,255,0.65)"
                  stroke="rgba(19,32,49,0.2)"
                />

                {chartData.yTicks.map((tick) => (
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

                {chartData.dates.length ? (
                  <text
                    x={PADDING.left}
                    y={SVG_HEIGHT - 12}
                    className="axis-label"
                  >
                    {chartData.dates[0]}
                  </text>
                ) : null}
                {chartData.dates.length ? (
                  <text
                    x={SVG_WIDTH - PADDING.right}
                    y={SVG_HEIGHT - 12}
                    textAnchor="end"
                    className="axis-label"
                  >
                    {chartData.dates[chartData.dates.length - 1]}
                  </text>
                ) : null}

                {chartType === "line"
                  ? chartData.perSeries.map((item) => {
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
                    })
                  : chartData.perSeries.map((item, seriesIndex) => {
                      if (!item.points.length) {
                        return null;
                      }
                      const visibleCount = Math.max(
                        chartData.perSeries.length,
                        1,
                      );
                      return item.points.map((point, pointIndex) => {
                        const barWidth = 10 / visibleCount;
                        const x = point.x - 5 + seriesIndex * barWidth;
                        const yBase = SVG_HEIGHT - PADDING.bottom;
                        return (
                          <rect
                            key={`${item.symbol}-${pointIndex}`}
                            x={x}
                            width={barWidth}
                            y={Math.min(point.y, yBase)}
                            height={Math.max(yBase - point.y, 1)}
                            fill={item.color}
                            opacity="0.8"
                          />
                        );
                      });
                    })}
              </svg>
            </div>
          ) : null}

          <div
            id="demo-market-legend"
            className="legend"
            role="group"
            aria-label="Series legend"
          >
            {series.map((item, index) => {
              const hidden = hiddenSymbols.has(item.symbol);
              return (
                <button
                  id={`demo-market-legend-item-${item.symbol.replace(/[^a-zA-Z0-9_-]/g, "-")}`}
                  key={item.symbol}
                  type="button"
                  className={`legend-item${hidden ? " hidden" : ""}`}
                  onClick={() => toggleLegendSymbol(item.symbol)}
                  aria-pressed={!hidden}
                >
                  <span
                    className="legend-color"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  {item.display_name} ({item.symbol})
                </button>
              );
            })}
          </div>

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
): Array<{ value: number; y: number; label: string }> {
  const count = 5;
  const ticks: Array<{ value: number; y: number; label: string }> = [];
  const plotHeight = SVG_HEIGHT - PADDING.top - PADDING.bottom;

  for (let index = 0; index < count; index += 1) {
    const ratio = index / (count - 1);
    const value = max - ratio * (max - min);
    const y = PADDING.top + ratio * plotHeight;
    ticks.push({
      value,
      y,
      label: value.toLocaleString(undefined, { maximumFractionDigits: 2 }),
    });
  }

  return ticks;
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
