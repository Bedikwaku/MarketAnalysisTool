import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { ApiClient, ApiClientError } from "../src/api/client";
import { TearsheetRoute } from "../src/routes/TearsheetRoute";

function buildClient(params?: {
  fail?: boolean;
  emptySummary?: boolean;
}): ApiClient {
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
      tearsheet: async () => {
        if (params?.fail) {
          throw new ApiClientError({
            code: "run_not_found",
            message: "Run was not found",
            requestId: "req-1",
            status: 404,
          });
        }

        return {
          run_id: "run-1",
          status: "queued",
          summary: params?.emptySummary ? {} : { return_pct: 0.52 },
          note: "placeholder payload",
        };
      },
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
  };
}

describe("tearsheet integration", () => {
  it("renders empty summary state safely", async () => {
    render(
      <MemoryRouter initialEntries={["/tearsheet/run-1"]}>
        <Routes>
          <Route
            path="/tearsheet/:runId"
            element={
              <TearsheetRoute apiClient={buildClient({ emptySummary: true })} />
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText("Run ID: run-1")).toBeInTheDocument();
      expect(
        screen.getByText("No summary metrics available yet."),
      ).toBeInTheDocument();
    });
  });

  it("renders envelope error message for missing runs", async () => {
    render(
      <MemoryRouter initialEntries={["/tearsheet/missing"]}>
        <Routes>
          <Route
            path="/tearsheet/:runId"
            element={<TearsheetRoute apiClient={buildClient({ fail: true })} />}
          />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(
        screen.getByText("run_not_found: Run was not found"),
      ).toBeInTheDocument();
    });
  });
});
