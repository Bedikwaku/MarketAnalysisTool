import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { App } from "../src/App";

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
        marketSeries: vi.fn(),
      },
    }),
  };
});

describe("app shell smoke", () => {
  it("renders app shell navigation and health panel", async () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: "Research Control Room" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Runs Workflow" }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/Backend health:/)).toBeInTheDocument();
      expect(screen.getByText("ok")).toBeInTheDocument();
    });
  });
});
