import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { ApiClient } from "../src/api/client";
import { DemoModeRoute } from "../src/routes/DemoModeRoute";

function buildClient(marketSeriesSpy?: ReturnType<typeof vi.fn>): ApiClient {
  const marketSeries =
    marketSeriesSpy ??
    vi.fn(
      async ({
        symbols,
        field,
        range,
      }: {
        symbols: string[];
        field?: string;
        range?: string;
      }) => ({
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
        series: symbols.map((symbol) => ({
          symbol,
          display_name: symbol,
          currency: "USD",
          provider: "yahoo",
          points: [
            { date: "2026-01-02", value: 100 },
            { date: "2026-01-03", value: 102 },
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
      }),
    );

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
    demo: { marketSeries },
  };
}

describe("demo mode controls", () => {
  it("supports asset select, field toggle, and range preset updates", async () => {
    const marketSeries = vi.fn(async ({ symbols, field, range }) => ({
      field: (field ?? "close") as "open" | "close" | "volume",
      range: (range ?? "1Y") as "1M" | "3M" | "6M" | "1Y" | "3Y" | "5Y" | "ALL",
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
        <DemoModeRoute apiClient={buildClient(marketSeries)} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: /Gold/i }));

    await waitFor(() => {
      expect(marketSeries).toHaveBeenCalledWith(
        expect.objectContaining({
          symbols: ["GC=F"],
          field: "close",
          range: "1Y",
        }),
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "OPEN" }));

    await waitFor(() => {
      expect(marketSeries).toHaveBeenCalledWith(
        expect.objectContaining({
          symbols: ["GC=F"],
          field: "open",
          range: "1Y",
        }),
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "3M" }));

    await waitFor(() => {
      expect(marketSeries).toHaveBeenCalledWith(
        expect.objectContaining({
          symbols: ["GC=F"],
          field: "open",
          range: "3M",
        }),
      );
    });
  });
});
