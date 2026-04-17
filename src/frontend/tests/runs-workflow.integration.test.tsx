import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ApiClient } from "../src/api/client";
import type { RunSummary } from "../src/api/types";
import { RunsWorkflowRoute } from "../src/routes/RunsWorkflowRoute";

function buildStatefulClient(): ApiClient {
  const runs: RunSummary[] = [];

  const apiClient = {
    health: async () => ({ status: "ok" }),
    projects: {
      list: async () => [{ id: "p1", name: "Project 1" }],
      create: async () => ({ id: "p1", name: "Project 1" }),
    },
    strategies: {
      listByProject: async () => [{ id: "s1", name: "Strategy 1" }],
      create: async () => ({ id: "s1", name: "Strategy 1" }),
    },
    runs: {
      list: async () => [...runs],
      create: async () => {
        const run: RunSummary = {
          id: `run-${runs.length + 1}`,
          project_id: "p1",
          strategy_id: "s1",
          status: "queued",
          dataset_version: "v-ui-default",
          config_hash: "hash-value",
          seed: 42,
          config: {},
          metrics: {},
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        };
        runs.unshift(run);
        return run;
      },
      get: async (runId: string) =>
        runs.find((item) => item.id === runId) as RunSummary,
      cancel: async (runId: string) => {
        const run = runs.find((item) => item.id === runId) as RunSummary;
        run.status = "canceled";
        return run;
      },
      tearsheet: async () => ({
        run_id: "run-1",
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
        field: "close" as const,
        range: "1Y" as const,
        interval: "1d" as const,
        series: [],
        warnings: [],
      }),
    },
  };

  return apiClient;
}

describe("runs workflow integration", () => {
  it("supports create -> monitor -> cancel flow", async () => {
    const apiClient = buildStatefulClient();

    render(
      <MemoryRouter>
        <RunsWorkflowRoute apiClient={apiClient} />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Create Run" }),
      ).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(
        screen.getByRole("option", { name: "Strategy 1" }),
      ).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText("Project selector"), {
      target: { value: "p1" },
    });
    fireEvent.change(screen.getByLabelText("Strategy selector"), {
      target: { value: "s1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Run" }));

    await waitFor(() => {
      expect(screen.getByText(/Run ID:\s*run-1/)).toBeInTheDocument();
      expect(screen.getByText(/Status:\s*queued/)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Cancel Run" }));

    await waitFor(() => {
      expect(screen.getByText(/Status:\s*canceled/)).toBeInTheDocument();
    });

    expect(screen.getByRole("button", { name: "Cancel Run" })).toBeDisabled();
  });
});
