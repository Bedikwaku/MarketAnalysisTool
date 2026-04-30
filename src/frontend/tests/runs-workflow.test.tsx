import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ApiClient, ApiClientError } from "../src/api/client";
import type { RunSummary } from "../src/api/types";
import { RunsWorkflowRoute } from "../src/routes/RunsWorkflowRoute";

function buildClient(params?: {
  runs?: RunSummary[];
  strategyCount?: number;
  failCreate?: boolean;
  failProjectsList?: boolean;
}): ApiClient {
  const runs = params?.runs ? [...params.runs] : [];
  const strategies = Array.from({ length: params?.strategyCount ?? 1 }).map(
    (_, index) => ({
      id: `s${index + 1}`,
      name: `Strategy ${index + 1}`,
    }),
  );

  const apiClient = {
    health: async () => ({ status: "ok" }),
    projects: {
      list: async () => {
        if (params?.failProjectsList) {
          throw new ApiClientError({
            code: "network_error",
            message:
              "Failed to reach backend at http://localhost:8000. Failed to fetch.",
            requestId: "",
            status: 0,
          });
        }
        return [{ id: "p1", name: "Project 1" }];
      },
      create: async () => ({ id: "p1", name: "Project 1" }),
    },
    strategies: {
      listByProject: async () => strategies,
      create: async () => ({ id: "s1", name: "Strategy 1" }),
    },
    runs: {
      list: async () => runs,
      create: async () => {
        if (params?.failCreate) {
          throw new ApiClientError({
            code: "run_create_failed",
            message: "Run creation failed",
            requestId: "req-1",
            status: 400,
          });
        }
        const created: RunSummary = {
          id: "run-1",
          project_id: "p1",
          strategy_id: "s1",
          status: "queued",
          dataset_version: "v-ui-default",
          config_hash: "abc123",
          seed: 42,
          config: {},
          metrics: {},
          created_at: "2026-01-01T00:00:00Z",
          updated_at: "2026-01-01T00:00:00Z",
        };
        runs.unshift(created);
        return created;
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

describe("runs workflow component", () => {
  it("shows validation error when required selectors are missing", async () => {
    const apiClient = buildClient({ strategyCount: 0 });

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

    fireEvent.click(screen.getByRole("button", { name: "Create Run" }));
    expect(
      screen.getByText("Project and strategy are required."),
    ).toBeInTheDocument();
  });

  it("surfaces backend envelope errors on run creation", async () => {
    const apiClient = buildClient({ failCreate: true });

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

    fireEvent.change(screen.getByLabelText("Strategy selector"), {
      target: { value: "s1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Run" }));

    await waitFor(() => {
      expect(
        screen.getByText("run_create_failed: Run creation failed"),
      ).toBeInTheDocument();
    });
  });

  it("shows validation error when dataset version is blank", async () => {
    const apiClient = buildClient();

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

    fireEvent.change(screen.getByLabelText("Strategy selector"), {
      target: { value: "s1" },
    });
    fireEvent.change(screen.getByLabelText("Dataset version"), {
      target: { value: "   " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Run" }));

    expect(screen.getByText("Dataset version is required.")).toBeInTheDocument();
  });

  it("shows validation error when seed is not an integer", async () => {
    const apiClient = buildClient();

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

    fireEvent.change(screen.getByLabelText("Strategy selector"), {
      target: { value: "s1" },
    });
    fireEvent.change(screen.getByLabelText("Seed"), {
      target: { value: "42.5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Run" }));

    expect(screen.getByText("Seed must be an integer.")).toBeInTheDocument();
  });

  it("exposes accessible labels for primary runs form controls", async () => {
    const apiClient = buildClient();

    render(
      <MemoryRouter>
        <RunsWorkflowRoute apiClient={apiClient} />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText("Project selector")).toBeInTheDocument();
    });

    expect(screen.getByLabelText("Strategy selector")).toBeInTheDocument();
    expect(screen.getByLabelText("Dataset version")).toBeInTheDocument();
    expect(screen.getByLabelText("Seed")).toBeInTheDocument();
  });

  it("surfaces network_error when backend cannot be reached", async () => {
    const apiClient = buildClient({ failProjectsList: true });

    render(
      <MemoryRouter>
        <RunsWorkflowRoute apiClient={apiClient} />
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
