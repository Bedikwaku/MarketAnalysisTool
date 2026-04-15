import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { App } from "../src/App";

const marketSeries = vi.fn(async ({ symbols, field, range }) => ({
  field: (field ?? "close") as "open" | "close" | "volume",
  range: (range ?? "1Y") as "1M" | "3M" | "6M" | "1Y" | "3Y" | "5Y" | "ALL",
  interval: "1d" as const,
  series: symbols.map((symbol: string, index: number) => ({
    symbol,
    display_name: symbol,
    currency: "USD",
    provider: "yahoo",
    points: [
      { date: "2026-01-01", value: 90 + index * 5 },
      { date: "2026-01-02", value: 92 + index * 5 },
      { date: "2026-01-03", value: 95 + index * 5 },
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
}));

vi.mock("../src/api/client", async (importOriginal) => {
  const mod = await importOriginal<typeof import("../src/api/client")>();
  return {
    ...mod,
    createApiClient: () => ({
      health: async () => ({ status: "ok" }),
      projects: { list: vi.fn(), create: vi.fn() },
      strategies: { listByProject: vi.fn(), create: vi.fn() },
      runs: {
        list: vi.fn(),
        create: vi.fn(),
        get: vi.fn(),
        cancel: vi.fn(),
        tearsheet: vi.fn(),
      },
      datasets: { list: vi.fn(), get: vi.fn(), createIngestion: vi.fn() },
      validation: { walkForward: vi.fn(), leakageCheck: vi.fn() },
      paper: {
        createAccount: vi.fn(),
        createDeployment: vi.fn(),
        getDrift: vi.fn(),
      },
      demo: {
        marketSeries,
      },
    }),
  };
});

describe("demo mode browser-driver flow", () => {
  it("navigates to demo mode, renders two assets, and updates range", async () => {
    marketSeries.mockClear();

    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Demo Mode" }));

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Demo Mode" }),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /SPY/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Bitcoin/i }));

    await waitFor(() => {
      expect(marketSeries).toHaveBeenCalledWith(
        expect.objectContaining({
          symbols: expect.arrayContaining(["SPY", "BTC-USD"]),
          range: "1Y",
        }),
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "3M" }));

    await waitFor(() => {
      expect(marketSeries).toHaveBeenCalledWith(
        expect.objectContaining({
          symbols: expect.arrayContaining(["SPY", "BTC-USD"]),
          range: "3M",
        }),
      );
    });
  });
});
