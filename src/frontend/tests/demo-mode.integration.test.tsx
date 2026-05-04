import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ApiClient } from "../src/api/client";
import { DemoModeRoute } from "../src/routes/DemoModeRoute";

function buildClient(): ApiClient {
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
      marketSeries: async ({ symbols, field, range }) => ({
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
        series: symbols.map((symbol, index) => ({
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
      }),
    },
  };
}

describe("demo mode integration", () => {
  it("renders multi-asset overlay and supports legend hide/show", async () => {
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
      expect(
        screen.getByRole("button", { name: /SPY \(SPY\)/i }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /BTC-USD \(BTC-USD\)/i }),
      ).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(
        container.querySelectorAll("polyline").length,
      ).toBeGreaterThanOrEqual(2);
    });

    fireEvent.click(screen.getByRole("button", { name: /SPY \(SPY\)/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /SPY \(SPY\)/i })).toHaveClass(
        "hidden",
      );
    });
  });
});
