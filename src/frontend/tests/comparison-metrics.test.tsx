import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ApiClient, ApiClientError } from "../src/api/client";
import type { RunSummary } from "../src/api/types";
import { ComparisonRoute } from "../src/routes/ComparisonRoute";

function buildClient(runs: RunSummary[], failRunsList = false): ApiClient {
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
      list: async () => {
        if (failRunsList) {
          throw new ApiClientError({
            code: "network_error",
            message:
              "Failed to reach backend at http://localhost:8000. Failed to fetch.",
            requestId: "",
            status: 0,
          });
        }
        return runs;
      },
      create: async () => runs[0],
      get: async () => runs[0],
      cancel: async () => runs[0],
      tearsheet: async () => ({
        run_id: runs[0]?.id ?? "",
        status: "queued",
        summary: {},
      }),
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
      marketSeries: async () => ({
        field: "close",
        range: "1Y",
        interval: "1d",
        series: [],
        warnings: [],
      }),
    },
  };
}

describe("comparison metric rendering", () => {
  it("renders side-by-side metrics for two runs", async () => {
    const runs: RunSummary[] = [
      {
        id: "run-2",
        project_id: "p1",
        strategy_id: "s1",
        status: "queued",
        dataset_version: "v2",
        config_hash: "hash-2",
        seed: 12,
        config: {},
        metrics: { return_pct: 1.2, sharpe: 0.9 },
        created_at: "2026-01-02T00:00:00Z",
        updated_at: "2026-01-02T00:00:00Z",
      },
      {
        id: "run-1",
        project_id: "p1",
        strategy_id: "s1",
        status: "canceled",
        dataset_version: "v1",
        config_hash: "hash-1",
        seed: 11,
        config: {},
        metrics: { return_pct: 0.7, sharpe: 0.6 },
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    ];

    render(
      <MemoryRouter>
        <ComparisonRoute apiClient={buildClient(runs)} />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Metric Comparison")).toBeInTheDocument();
    });

    expect(screen.getByText("Left Status")).toBeInTheDocument();
    expect(screen.getByText("Right Status")).toBeInTheDocument();
    expect(screen.getByText("1.2000")).toBeInTheDocument();
    expect(screen.getByText("0.7000")).toBeInTheDocument();
  });

  it("renders volatility and max drawdown metrics when present", async () => {
    const runs: RunSummary[] = [
      {
        id: "run-2",
        project_id: "p1",
        strategy_id: "s1",
        status: "queued",
        dataset_version: "v2",
        config_hash: "hash-2",
        seed: 12,
        config: {},
        metrics: {
          return_pct: 1.2,
          volatility_pct: 0.23,
          max_drawdown_pct: -0.11,
        },
        created_at: "2026-01-02T00:00:00Z",
        updated_at: "2026-01-02T00:00:00Z",
      },
      {
        id: "run-1",
        project_id: "p1",
        strategy_id: "s1",
        status: "completed",
        dataset_version: "v1",
        config_hash: "hash-1",
        seed: 11,
        config: {},
        metrics: {
          return_pct: 0.7,
          volatility_pct: 0.18,
          max_drawdown_pct: -0.2,
        },
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    ];

    render(
      <MemoryRouter>
        <ComparisonRoute apiClient={buildClient(runs)} />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Metric Comparison")).toBeInTheDocument();
    });

    expect(screen.getByText("volatility_pct")).toBeInTheDocument();
    expect(screen.getByText("max_drawdown_pct")).toBeInTheDocument();
    expect(screen.getByText("0.2300")).toBeInTheDocument();
    expect(screen.getByText("-0.1100")).toBeInTheDocument();
  });

  it("renders compare empty state when fewer than two runs exist", async () => {
    const runs: RunSummary[] = [
      {
        id: "run-1",
        project_id: "p1",
        strategy_id: "s1",
        status: "queued",
        dataset_version: "v1",
        config_hash: "hash-1",
        seed: 11,
        config: {},
        metrics: {},
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    ];

    render(
      <MemoryRouter>
        <ComparisonRoute apiClient={buildClient(runs)} />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText("At least two runs are required for comparison."),
      ).toBeInTheDocument();
    });
  });

  it("renders network_error when runs cannot be loaded", async () => {
    render(
      <MemoryRouter>
        <ComparisonRoute apiClient={buildClient([], true)} />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(
          "network_error: Failed to reach backend at http://localhost:8000. Failed to fetch.",
        ),
      ).toBeInTheDocument();
    });
  });
});
