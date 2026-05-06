import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { ApiClient, ApiClientError } from "../src/api/client";
import { DemoModeRoute } from "../src/routes/DemoModeRoute";

interface TestClientOptions {
  marketSeriesSpy?: ReturnType<typeof vi.fn>;
  shouldError?: boolean;
  errorCode?: string;
  errorMessage?: string;
}

function buildClient(options: TestClientOptions = {}): ApiClient {
  const {
    marketSeriesSpy,
    shouldError = false,
    errorCode = "all_symbols_failed",
    errorMessage = "No symbols could be served",
  } = options;

  const marketSeries =
    marketSeriesSpy ??
    vi.fn(async ({ symbols, field, range }) => {
      if (shouldError) {
        const error = new ApiClientError({
          code: errorCode,
          message: errorMessage,
          requestId: "test-request-id",
          status: 503,
        });
        throw error;
      }
      return {
        field: (field ?? "close") as "open" | "close" | "volume",
        range: (range ?? "1Y") as
          | "1M"
          | "3M"
          | "6M"
          | "1Y"
          | "3Y"
          | "5Y"
          | "ALL",
        interval: "1d" as const,
        series: symbols.map((symbol: string, index: number) => ({
          symbol,
          display_name: symbol,
          currency: "USD",
          provider: "yahoo",
          points: [
            { date: "2026-01-02", value: 100 + index * 4 },
            { date: "2026-01-03", value: 102 + index * 4 },
            { date: "2026-01-04", value: 103 + index * 4 },
          ],
          metadata: {
            requested_field: (field ?? "close") as "open" | "close" | "volume",
            served_field: (field ?? "close") as "open" | "close" | "volume",
            point_count: 3,
            lag_days: 2,
            partial: false,
          },
        })),
        warnings: [],
      };
    });

  return {
    health: async () => ({ status: "ok" }),
    projects: {
      list: async () => [],
      create: async () => ({ id: "", name: "" }),
    },
    strategies: {
      listByProject: async () => [],
      create: async () => ({ id: "", name: "" }),
    },
    runs: {
      list: async () => [],
      create: async () => {
        throw new Error("unused");
      },
      get: async () => {
        throw new Error("unused");
      },
      cancel: async () => {
        throw new Error("unused");
      },
      tearsheet: async () => ({ run_id: "", status: "queued", summary: {} }),
    },
    datasets: {
      list: async () => [],
      get: async () => ({}),
      createIngestion: async () => ({}),
    },
    validation: {
      walkForward: async () => ({}),
      leakageCheck: async () => ({}),
    },
    paper: {
      createAccount: async () => ({}),
      createDeployment: async () => ({}),
      getDrift: async () => ({}),
    },
    demo: {
      marketSeries,
    },
  };
}

describe("demo mode browser-driver e2e", () => {
  describe("QA-001: Successful Multi-Symbol Request and Chart Render", () => {
    it("renders multi-symbol chart with stable id selectors", async () => {
      const marketSeriesSpy = vi.fn(async ({ symbols }) => ({
        field: "close" as const,
        range: "1Y" as const,
        interval: "1d" as const,
        series: symbols.map((symbol: string, index: number) => ({
          symbol,
          display_name: symbol,
          currency: "USD",
          provider: "yahoo",
          points: [
            { date: "2026-01-02", value: 100 + index * 4 },
            { date: "2026-01-03", value: 102 + index * 4 },
            { date: "2026-01-04", value: 103 + index * 4 },
          ],
          metadata: {
            requested_field: "close" as const,
            served_field: "close" as const,
            point_count: 3,
            lag_days: 2,
            partial: false,
          },
        })),
        warnings: [],
      }));

      const { container } = render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient({ marketSeriesSpy })} />
        </MemoryRouter>,
      );

      // Assert main panel exists with stable id
      expect(document.getElementById("demo-market-panel")).toBeInTheDocument();

      // Select multiple assets using stable selectors
      const spyButton = screen.getByRole("button", { name: /SPY/i });
      const btcButton = screen.getByRole("button", { name: /Bitcoin/i });
      expect(spyButton).toBeInTheDocument();
      expect(btcButton).toBeInTheDocument();

      fireEvent.click(spyButton);
      fireEvent.click(btcButton);

      const lineButton = document.getElementById("demo-market-chart-type-line");
      expect(lineButton).toBeInTheDocument();
      fireEvent.click(lineButton!);

      // Wait for chart to render with stable selector
      await waitFor(() => {
        const chart = document.getElementById("demo-market-chart");
        expect(chart).toBeInTheDocument();
        const polylines = container.querySelectorAll("polyline");
        expect(polylines.length).toBeGreaterThanOrEqual(2);
      });

      // Verify API was called with correct symbols
      expect(marketSeriesSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          symbols: expect.arrayContaining(["SPY", "BTC-USD"]),
        }),
      );
    });

    it("displays per-slot legends with asset labels", async () => {
      render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient()} />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));

      const lineButton = document.getElementById("demo-market-chart-type-line");
      expect(lineButton).toBeInTheDocument();
      fireEvent.click(lineButton!);
      fireEvent.click(screen.getByRole("button", { name: /Gold/i }));

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /SPY \(SPY\)/i }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole("button", { name: /GC=F \(GC=F\)/i }),
        ).toBeInTheDocument();
      });
    });

    it("shows a legend for each populated subplot", async () => {
      const { container } = render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient()} />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));
      fireEvent.click(screen.getByRole("button", { name: /Bitcoin/i }));

      await waitFor(() => {
        const legends = container.querySelectorAll(".chart-slot-legend");
        expect(legends.length).toBe(2);
      });
    });

    it("adds price, volatility, and index overlays in a slot", async () => {
      const { container } = render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient()} />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));

      await waitFor(() => {
        expect(
          container.querySelector(".chart-slot-legend"),
        ).toBeInTheDocument();
      });

      const addButtons = screen.getAllByRole("button", {
        name: /add another series/i,
      });
      fireEvent.click(addButtons[0]);

      const slotInput = screen.getByPlaceholderText(/Type symbol or function/i);
      fireEvent.change(slotInput, { target: { value: "VOL(SPY)" } });
      fireEvent.keyDown(slotInput, { key: "Enter", code: "Enter" });

      await waitFor(() => {
        const label = container.querySelector(".chart-slot-label");
        expect(label?.textContent).toContain("VOL(SPY)");
      });

      fireEvent.click(addButtons[0]);
      const slotInputIndex = screen.getByPlaceholderText(
        /Type symbol or function/i,
      );
      fireEvent.change(slotInputIndex, { target: { value: "^TNX" } });
      fireEvent.keyDown(slotInputIndex, { key: "Enter", code: "Enter" });

      await waitFor(() => {
        const label = container.querySelector(".chart-slot-label");
        expect(label?.textContent).toContain("^TNX");
      });
    });
  });

  describe("QA-001: Unsupported Symbol Validation", () => {
    it("handles unsupported symbol with warning display", async () => {
      const marketSeriesSpy = vi.fn(async ({ symbols }) => ({
        field: "close" as const,
        range: "1Y" as const,
        interval: "1d" as const,
        series: [
          {
            symbol: "SPY",
            display_name: "SPY",
            currency: "USD",
            provider: "yahoo",
            points: [
              { date: "2026-01-02", value: 100 },
              { date: "2026-01-03", value: 102 },
            ],
            metadata: {
              requested_field: "close" as const,
              served_field: "close" as const,
              point_count: 2,
              lag_days: 2,
              partial: false,
            },
          },
        ],
        warnings: [
          {
            symbol: "UNSUPPORTED",
            code: "symbol_not_supported",
            message: "Symbol UNSUPPORTED is not available in demo mode",
          },
        ],
      }));

      render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient({ marketSeriesSpy })} />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));

      await waitFor(() => {
        const warningsContainer = document.getElementById(
          "demo-market-warnings",
        );
        expect(warningsContainer).toBeInTheDocument();
      });

      // Verify warning is displayed but doesn't block chart rendering
      expect(document.getElementById("demo-market-chart")).toBeInTheDocument();
    });
  });

  describe("QA-001: Partial Success with Non-Blocking Warnings", () => {
    it("renders partial success with warnings displayed", async () => {
      const marketSeriesSpy = vi.fn(async ({ symbols }) => ({
        field: "close" as const,
        range: "1Y" as const,
        interval: "1d" as const,
        series: [
          {
            symbol: "SPY",
            display_name: "SPY",
            currency: "USD",
            provider: "yahoo",
            points: [
              { date: "2026-01-02", value: 100 },
              { date: "2026-01-03", value: 102 },
              { date: "2026-01-04", value: 103 },
            ],
            metadata: {
              requested_field: "close" as const,
              served_field: "close" as const,
              point_count: 3,
              lag_days: 2,
              partial: false,
            },
          },
        ],
        warnings: [
          {
            symbol: "GC=F",
            code: "provider_timeout",
            message: "Yahoo Finance timeout, data unavailable",
          },
        ],
      }));

      const { container } = render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient({ marketSeriesSpy })} />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));
      fireEvent.click(screen.getByRole("button", { name: /Gold/i }));

      // Wait for successful series to render
      await waitFor(() => {
        const chart = document.getElementById("demo-market-chart");
        expect(chart).toBeInTheDocument();
      });

      // Verify warnings are displayed
      await waitFor(() => {
        const warnings = document.getElementById("demo-market-warnings");
        expect(warnings).toBeInTheDocument();
        const warningItems = container.querySelectorAll(
          "[id^='demo-market-warning-']",
        );
        expect(warningItems.length).toBeGreaterThan(0);
      });
    });
  });

  describe("QA-001: All Symbols Failed Path with Error State", () => {
    it("displays error state when all symbols fail", async () => {
      const errorClient = buildClient({
        shouldError: true,
        errorCode: "all_symbols_failed",
        errorMessage: "All requested symbols failed to retrieve data",
      });

      render(
        <MemoryRouter>
          <DemoModeRoute apiClient={errorClient} />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));

      await waitFor(() => {
        const errorState = document.getElementById("demo-market-error-state");
        expect(errorState).toBeInTheDocument();
      });

      // Verify chart is not rendered in error state
      expect(
        document.getElementById("demo-market-chart"),
      ).not.toBeInTheDocument();
    });
  });

  describe("QA-001: Parameter Changes Trigger Deterministic Refresh", () => {
    it("refreshes chart when field changes", async () => {
      const marketSeriesSpy = vi.fn(async ({ symbols, field }) => ({
        field: (field ?? "close") as "open" | "close" | "volume",
        range: "1Y" as const,
        interval: "1d" as const,
        series: symbols.map((symbol: string) => ({
          symbol,
          display_name: symbol,
          currency: "USD",
          provider: "yahoo",
          points: [
            {
              date: "2026-01-02",
              value: 50 + (field === "volume" ? 1000000 : 100),
            },
            {
              date: "2026-01-03",
              value: 52 + (field === "volume" ? 1000000 : 102),
            },
          ],
          metadata: {
            requested_field: (field ?? "close") as "open" | "close" | "volume",
            served_field: (field ?? "close") as "open" | "close" | "volume",
            point_count: 2,
            lag_days: 2,
            partial: false,
          },
        })),
        warnings: [],
      }));

      render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient({ marketSeriesSpy })} />
        </MemoryRouter>,
      );

      // Select asset and wait for initial render
      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));

      await waitFor(() => {
        expect(
          document.getElementById("demo-market-chart"),
        ).toBeInTheDocument();
      });

      const initialCallCount = marketSeriesSpy.mock.calls.length;

      // Change field from close to volume
      const volumeButton = document.getElementById("demo-market-field-volume");
      expect(volumeButton).toBeInTheDocument();
      fireEvent.click(volumeButton!);

      // Wait for new API call
      await waitFor(() => {
        expect(marketSeriesSpy.mock.calls.length).toBeGreaterThan(
          initialCallCount,
        );
        expect(marketSeriesSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            field: "volume",
          }),
        );
      });
    });

    it("refreshes chart when range changes", async () => {
      const marketSeriesSpy = vi.fn(async ({ symbols, range }) => ({
        field: "close" as const,
        range: (range ?? "1Y") as
          | "1M"
          | "3M"
          | "6M"
          | "1Y"
          | "3Y"
          | "5Y"
          | "ALL",
        interval: "1d" as const,
        series: symbols.map((symbol: string) => ({
          symbol,
          display_name: symbol,
          currency: "USD",
          provider: "yahoo",
          points: [
            { date: "2026-01-02", value: 100 },
            { date: "2026-01-03", value: 102 },
          ],
          metadata: {
            requested_field: "close" as const,
            served_field: "close" as const,
            point_count: 2,
            lag_days: 2,
            partial: false,
          },
        })),
        warnings: [],
      }));

      render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient({ marketSeriesSpy })} />
        </MemoryRouter>,
      );

      // Select asset
      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));

      await waitFor(() => {
        expect(
          document.getElementById("demo-market-chart"),
        ).toBeInTheDocument();
      });

      const initialCallCount = marketSeriesSpy.mock.calls.length;

      // Change range from 1Y to 3M
      const rangeButton = document.getElementById("demo-market-range-3M");
      expect(rangeButton).toBeInTheDocument();
      fireEvent.click(rangeButton!);

      // Wait for new API call
      await waitFor(() => {
        expect(marketSeriesSpy.mock.calls.length).toBeGreaterThan(
          initialCallCount,
        );
        expect(marketSeriesSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            range: "3M",
          }),
        );
      });
    });

    it("refreshes chart when chart type changes", async () => {
      const { container } = render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient()} />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));

      const lineButton = document.getElementById("demo-market-chart-type-line");
      expect(lineButton).toBeInTheDocument();
      fireEvent.click(lineButton!);

      await waitFor(() => {
        let polylines = container.querySelectorAll("polyline");
        expect(polylines.length).toBeGreaterThan(0);
      });

      // Switch to bar chart
      const barChartButton = document.getElementById(
        "demo-market-chart-type-bar",
      );
      expect(barChartButton).toBeInTheDocument();
      fireEvent.click(barChartButton!);

      // Chart should update with rectangles for bar chart
      await waitFor(() => {
        const rects = container.querySelectorAll("rect");
        expect(rects.length).toBeGreaterThan(0);
      });
    });
  });

  describe("QA-001: Legend Interactivity", () => {
    it("toggles asset visibility via legend", async () => {
      const { container } = render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient()} />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));
      fireEvent.click(screen.getByRole("button", { name: /Bitcoin/i }));

      const lineButton = document.getElementById("demo-market-chart-type-line");
      expect(lineButton).toBeInTheDocument();
      fireEvent.click(lineButton!);

      await waitFor(() => {
        const polylines = container.querySelectorAll("polyline");
        expect(polylines.length).toBeGreaterThanOrEqual(2);
      });

      const spyLegendItem = screen.getByRole("button", {
        name: /SPY \(SPY\)/i,
      });
      expect(spyLegendItem).toBeInTheDocument();

      // Click legend to hide SPY
      fireEvent.click(spyLegendItem);

      await waitFor(() => {
        expect(spyLegendItem).toHaveClass("hidden");
      });

      // Verify only one polyline remains visible
      const visiblePolylines = Array.from(
        container.querySelectorAll("polyline"),
      ).filter((pl) => !pl.classList.contains("hidden"));
      expect(visiblePolylines.length).toBe(1);
    });
  });

  describe("QA-001: Asset Selection and Deselection", () => {
    it("clears chart when all assets are deselected", async () => {
      const { container } = render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient()} />
        </MemoryRouter>,
      );

      const spyButton = screen.getByRole("button", { name: /SPY/i });
      fireEvent.click(spyButton);

      await waitFor(() => {
        expect(
          document.getElementById("demo-market-chart"),
        ).toBeInTheDocument();
      });

      // Deselect the asset
      fireEvent.click(spyButton);

      await waitFor(() => {
        // Chart should be removed or empty
        const polylines = container.querySelectorAll("polyline");
        expect(polylines.length).toBe(0);
      });
    });
  });

  describe("QA-001: Deterministic Loading and Error States", () => {
    it("displays loading state during data fetch", async () => {
      let resolveMarketSeries: ((value: any) => void) | null = null;
      const marketSeriesSpy = vi.fn(
        () =>
          new Promise((resolve) => {
            resolveMarketSeries = resolve;
          }),
      );

      render(
        <MemoryRouter>
          <DemoModeRoute apiClient={buildClient({ marketSeriesSpy })} />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));

      // Should show loading state
      await waitFor(() => {
        const loadingState = document.getElementById(
          "demo-market-loading-state",
        );
        expect(loadingState).toBeInTheDocument();
      });

      // Resolve the promise
      resolveMarketSeries?.({
        field: "close",
        range: "1Y",
        interval: "1d",
        series: [
          {
            symbol: "SPY",
            display_name: "SPY",
            currency: "USD",
            provider: "yahoo",
            points: [{ date: "2026-01-02", value: 100 }],
            metadata: {
              requested_field: "close",
              served_field: "close",
              point_count: 1,
              lag_days: 2,
              partial: false,
            },
          },
        ],
        warnings: [],
      });

      // Loading state should be gone
      await waitFor(() => {
        const loadingState = document.getElementById(
          "demo-market-loading-state",
        );
        expect(loadingState).not.toBeInTheDocument();
      });
    });

    it("displays http_error when API returns 404 Not Found", async () => {
      const errorClient = buildClient({
        shouldError: true,
        errorCode: "http_error",
        errorMessage: "Not Found",
      });

      render(
        <MemoryRouter>
          <DemoModeRoute apiClient={errorClient} />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByRole("button", { name: /SPY/i }));

      // Error state should display with error code and message
      await waitFor(() => {
        const errorState = document.getElementById("demo-market-error-state");
        expect(errorState).toBeInTheDocument();
        expect(errorState).toHaveTextContent("http_error: Not Found");
      });

      // Chart should not be rendered in error state
      expect(
        document.getElementById("demo-market-chart"),
      ).not.toBeInTheDocument();
    });
  });
});
