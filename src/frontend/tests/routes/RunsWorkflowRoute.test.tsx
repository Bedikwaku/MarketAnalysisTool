import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { RunsWorkflowRoute } from "../../src/routes/RunsWorkflowRoute";
import type { ApiClient } from "../../src/api/client";

const mockApiClient: Partial<ApiClient> = {
  projects: {
    list: vi.fn(async () => [
      { id: "p1", name: "Project 1" },
      { id: "p2", name: "Project 2" },
    ]),
    create: vi.fn(async (body) => ({ id: "p3", name: body.name })),
  } as any,
  strategies: {
    listByProject: vi.fn(async () => [
      { id: "s1", name: "Strategy 1" },
    ]),
    create: vi.fn(async (projectId, body) => ({
      id: "s2",
      name: body.name,
    })),
  } as any,
  runs: {
    list: vi.fn(async () => [
      {
        id: "r1",
        status: "completed",
        dataset_version: "v1",
        seed: 42,
        config_hash: "abc123def456",
      },
    ]),
    create: vi.fn(async (body) => ({
      id: "r2",
      status: "created",
      dataset_version: body.config.dataset_version,
      seed: body.config.seed,
      config_hash: "new123hash456",
    })),
    get: vi.fn(async (runId) => ({
      id: runId,
      status: "running",
      dataset_version: "v1",
      seed: 42,
      config_hash: "abc123def456",
    })),
    cancel: vi.fn(async (runId) => ({
      id: runId,
      status: "cancelled",
      dataset_version: "v1",
      seed: 42,
      config_hash: "abc123def456",
    })),
  } as any,
};

describe("RunsWorkflowRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should render the component with all section IDs", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      expect(screen.getByDisplayValue("Project 1")).toBeInTheDocument();
    });

    // Check section IDs
    expect(document.getElementById("runs-selectors-section")).toBeTruthy();
    expect(document.getElementById("runs-project-selector-wrapper")).toBeTruthy();
    expect(document.getElementById("runs-strategy-selector-wrapper")).toBeTruthy();
    expect(document.getElementById("runs-seed-wrapper")).toBeTruthy();
    expect(document.getElementById("runs-dataset-version-wrapper")).toBeTruthy();
  });

  it("should load projects on mount", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      expect(mockApiClient.projects?.list).toHaveBeenCalled();
      expect(screen.getByDisplayValue("Project 1")).toBeInTheDocument();
    });
  });

  it("should load runs on mount", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      expect(mockApiClient.runs?.list).toHaveBeenCalled();
    });
  });

  it("should load strategies when project is selected", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    const projectSelector = await screen.findByDisplayValue("Project 1");

    fireEvent.change(projectSelector, { target: { value: "p1" } });

    await waitFor(() => {
      expect(mockApiClient.strategies?.listByProject).toHaveBeenCalledWith("p1");
    });
  });

  it("should have stable selector IDs", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      expect(document.getElementById("runs-project-selector")).toBeTruthy();
      expect(document.getElementById("runs-strategy-selector")).toBeTruthy();
      expect(document.getElementById("runs-dataset-version-input")).toBeTruthy();
      expect(document.getElementById("runs-seed-input")).toBeTruthy();
    });
  });

  it("should have stable button IDs", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      expect(document.getElementById("runs-project-new-button")).toBeTruthy();
      expect(document.getElementById("runs-strategy-new-button")).toBeTruthy();
      expect(document.getElementById("runs-create-run-button")).toBeTruthy();
    });
  });

  it("should have stable list and detail section IDs", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      expect(document.getElementById("runs-list-section")).toBeTruthy();
      expect(document.getElementById("runs-detail-section")).toBeTruthy();
      expect(document.getElementById("runs-list")).toBeTruthy();
      expect(document.getElementById("runs-detail-content")).toBeTruthy();
    });
  });

  it("should render run items with stable IDs", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      expect(document.getElementById("runs-run-item-r1")).toBeTruthy();
    });
  });

  it("should render run detail elements with stable IDs", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      const runItem = document.getElementById("runs-run-item-r1");
      expect(runItem).toBeTruthy();
    });

    const runItem = document.getElementById("runs-run-item-r1");
    const runButton = runItem?.querySelector("button");
    
    expect(runButton).toBeTruthy();
    if (runButton) {
      fireEvent.click(runButton);
    }

    await waitFor(() => {
      expect(document.getElementById("runs-detail-id")).toBeTruthy();
      expect(document.getElementById("runs-detail-status")).toBeTruthy();
      expect(document.getElementById("runs-detail-dataset-version")).toBeTruthy();
      expect(document.getElementById("runs-detail-seed")).toBeTruthy();
      expect(document.getElementById("runs-detail-config-hash")).toBeTruthy();
      expect(document.getElementById("runs-cancel-button")).toBeTruthy();
    });
  });

  it("should validate seed input before creating run", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    const seedInput = await screen.findByDisplayValue("42");
    fireEvent.change(seedInput, { target: { value: "not-a-number" } });

    const createButton = document.getElementById("runs-create-run-button");
    fireEvent.click(createButton!);

    await waitFor(() => {
      expect(screen.getByText(/Seed must be an integer/)).toBeInTheDocument();
    });

    expect(mockApiClient.runs?.create).not.toHaveBeenCalled();
  });

  it("should validate dataset version before creating run", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    const datasetInput = await screen.findByDisplayValue("v-ui-default");
    fireEvent.change(datasetInput, { target: { value: "" } });

    const createButton = document.getElementById("runs-create-run-button");
    fireEvent.click(createButton!);

    await waitFor(() => {
      expect(
        screen.getByText(/Dataset version is required/)
      ).toBeInTheDocument();
    });

    expect(mockApiClient.runs?.create).not.toHaveBeenCalled();
  });

  it("should show error when project or strategy not selected", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    const createButton = document.getElementById("runs-create-run-button");
    fireEvent.click(createButton!);

    await waitFor(() => {
      expect(
        screen.getByText(/Project and strategy are required/)
      ).toBeInTheDocument();
    });

    expect(mockApiClient.runs?.create).not.toHaveBeenCalled();
  });

  it("should have stable error message ID", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    const createButton = document.getElementById("runs-create-run-button");
    fireEvent.click(createButton!);

    await waitFor(() => {
      expect(document.getElementById("runs-form-error")).toBeInTheDocument();
    });
  });

  it("should open project modal when + New button clicked", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    const newProjectButton = document.getElementById("runs-project-new-button");
    await waitFor(() => {
      fireEvent.click(newProjectButton!);
    });

    await waitFor(() => {
      expect(document.getElementById("runs-project-modal")).toBeInTheDocument();
    });
  });

  it("should open strategy modal when strategy + New button clicked", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      const projectSelector = screen.getByDisplayValue("Project 1");
      fireEvent.change(projectSelector, { target: { value: "p1" } });
    });

    const strategyNewButton = document.getElementById("runs-strategy-new-button");
    fireEvent.click(strategyNewButton!);

    await waitFor(() => {
      expect(
        document.getElementById("runs-strategy-modal")
      ).toBeInTheDocument();
    });
  });

  it("should disable strategy selector when no project selected", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    const strategySelector = await screen.findByLabelText("Strategy selector");
    // Selector is only disabled when no project id is set
    const projectSelector = await screen.findByDisplayValue("Project 1");
    fireEvent.change(projectSelector, { target: { value: "" } });

    await waitFor(() => {
      expect(strategySelector).toBeDisabled();
    });
  });

  it("should disable strategy new button when no project selected", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    const projectSelector = await screen.findByDisplayValue("Project 1");
    fireEvent.change(projectSelector, { target: { value: "" } });

    await waitFor(() => {
      const strategyNewButton = document.getElementById("runs-strategy-new-button");
      expect(strategyNewButton).toBeDisabled();
    });
  });

  it("should show empty state for runs when list is empty", async () => {
    (mockApiClient.runs?.list as any).mockResolvedValueOnce([]);

    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      expect(document.getElementById("runs-empty-state")).toBeInTheDocument();
    });
  });

  it("should show empty state for run detail when none selected", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      expect(
        document.getElementById("runs-detail-empty-state")
      ).toBeInTheDocument();
    });
  });

  it("should select first run by default", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      expect(mockApiClient.runs?.get).toHaveBeenCalledWith("r1");
    });
  });

  it("should select first project by default", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      expect(mockApiClient.strategies?.listByProject).toHaveBeenCalledWith("p1");
    });
  });

  it("should select first strategy when project changes", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    const projectSelector = await screen.findByDisplayValue("Project 1");
    fireEvent.change(projectSelector, { target: { value: "p2" } });

    await waitFor(() => {
      expect(mockApiClient.strategies?.listByProject).toHaveBeenCalledWith("p2");
    });
  });

  it("should enable strategy new button when project selected", async () => {
    render(<RunsWorkflowRoute apiClient={mockApiClient as ApiClient} />);

    await waitFor(() => {
      const strategyNewButton = document.getElementById("runs-strategy-new-button");
      expect(strategyNewButton).not.toBeDisabled();
    });
  });
});
