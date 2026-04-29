import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { StrategyCreateModal } from "../../src/components/StrategyCreateModal";
import type { ApiClient } from "../../src/api/client";

const mockApiClient: Partial<ApiClient> = {
  strategies: {
    create: vi.fn(async (projectId, body) => ({
      id: "s1",
      name: body.name,
      description: body.description,
      code: body.code,
    })),
  } as any,
};

describe("StrategyCreateModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should not render when not open", () => {
    render(
      <StrategyCreateModal
        isOpen={false}
        projectId="p1"
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    expect(document.getElementById("runs-strategy-modal")).not.toBeInTheDocument();
  });

  it("should not render when projectId is null", () => {
    render(
      <StrategyCreateModal
        isOpen={true}
        projectId={null}
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    expect(document.getElementById("runs-strategy-modal")).not.toBeInTheDocument();
  });

  it("should render when open and projectId is provided", () => {
    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    expect(document.getElementById("runs-strategy-modal")).toBeInTheDocument();
  });

  it("should have all required stable IDs", () => {
    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    expect(document.getElementById("runs-strategy-name-input")).toBeTruthy();
    expect(document.getElementById("runs-strategy-description-input")).toBeTruthy();
    expect(document.getElementById("runs-strategy-code-input")).toBeTruthy();
    expect(document.getElementById("runs-strategy-save-button")).toBeTruthy();
    expect(document.getElementById("runs-strategy-cancel-button")).toBeTruthy();
  });

  it("should focus name input when opened", async () => {
    const { rerender } = render(
      <StrategyCreateModal
        isOpen={false}
        projectId="p1"
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    rerender(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    await waitFor(() => {
      expect(document.getElementById("runs-strategy-name-input")).toBe(
        document.activeElement
      );
    });
  });

  it("should validate strategy name on submit", async () => {
    const onSuccess = vi.fn();
    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={() => {}}
        onSuccess={onSuccess}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const saveButton = document.getElementById("runs-strategy-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(
        document.getElementById("runs-strategy-form-error")
      ).toBeInTheDocument();
    });

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("should reject names exceeding 128 characters", async () => {
    const onSuccess = vi.fn();
    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={() => {}}
        onSuccess={onSuccess}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-strategy-name-input"
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "a".repeat(129) } });

    const saveButton = document.getElementById("runs-strategy-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(
        document.getElementById("runs-strategy-form-error")
      ).toBeInTheDocument();
    });

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("should create strategy with valid name", async () => {
    const onClose = vi.fn();
    const onSuccess = vi.fn();

    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={onClose}
        onSuccess={onSuccess}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-strategy-name-input"
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "My Strategy" } });

    const saveButton = document.getElementById("runs-strategy-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(mockApiClient.strategies?.create).toHaveBeenCalledWith("p1", {
        name: "My Strategy",
        description: undefined,
        code: undefined,
      });
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("should create strategy with description and code", async () => {
    const onClose = vi.fn();
    const onSuccess = vi.fn();

    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={onClose}
        onSuccess={onSuccess}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-strategy-name-input"
    ) as HTMLInputElement;
    const descInput = document.getElementById(
      "runs-strategy-description-input"
    ) as HTMLTextAreaElement;
    const codeInput = document.getElementById(
      "runs-strategy-code-input"
    ) as HTMLTextAreaElement;

    fireEvent.change(nameInput, { target: { value: "My Strategy" } });
    fireEvent.change(descInput, { target: { value: "A great strategy" } });
    fireEvent.change(codeInput, { target: { value: "def strategy(): pass" } });

    const saveButton = document.getElementById("runs-strategy-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(mockApiClient.strategies?.create).toHaveBeenCalledWith("p1", {
        name: "My Strategy",
        description: "A great strategy",
        code: "def strategy(): pass",
      });
    });
  });

  it("should show error when API fails", async () => {
    (mockApiClient.strategies?.create as any).mockRejectedValueOnce(
      new Error("API Error")
    );

    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-strategy-name-input"
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "My Strategy" } });

    const saveButton = document.getElementById("runs-strategy-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      const errorElement = document.getElementById(
        "runs-strategy-form-error"
      );
      expect(errorElement?.textContent).toContain("API Error");
    });
  });

  it("should call onClose when cancel button clicked", async () => {
    const onClose = vi.fn();

    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={onClose}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const cancelButton = document.getElementById("runs-strategy-cancel-button");
    fireEvent.click(cancelButton!);

    expect(onClose).toHaveBeenCalled();
  });

  it("should disable buttons while saving", async () => {
    (mockApiClient.strategies?.create as any).mockImplementationOnce(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                id: "s1",
                name: "My Strategy",
              }),
            100
          )
        )
    );

    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-strategy-name-input"
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "My Strategy" } });

    const saveButton = document.getElementById(
      "runs-strategy-save-button"
    ) as HTMLButtonElement;
    const cancelButton = document.getElementById(
      "runs-strategy-cancel-button"
    ) as HTMLButtonElement;

    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(saveButton.disabled).toBe(true);
      expect(cancelButton.disabled).toBe(true);
      expect(nameInput.disabled).toBe(true);
    });
  });

  it("should trim whitespace from inputs", async () => {
    const onClose = vi.fn();
    const onSuccess = vi.fn();

    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={onClose}
        onSuccess={onSuccess}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-strategy-name-input"
    ) as HTMLInputElement;
    const descInput = document.getElementById(
      "runs-strategy-description-input"
    ) as HTMLTextAreaElement;
    const codeInput = document.getElementById(
      "runs-strategy-code-input"
    ) as HTMLTextAreaElement;

    fireEvent.change(nameInput, { target: { value: "  My Strategy  " } });
    fireEvent.change(descInput, {
      target: { value: "  A great strategy  " },
    });
    fireEvent.change(codeInput, {
      target: { value: "  def strategy(): pass  " },
    });

    const saveButton = document.getElementById("runs-strategy-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(mockApiClient.strategies?.create).toHaveBeenCalledWith("p1", {
        name: "My Strategy",
        description: "A great strategy",
        code: "def strategy(): pass",
      });
    });
  });

  it("should pass correct projectId to API", async () => {
    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p123"
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-strategy-name-input"
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "My Strategy" } });

    const saveButton = document.getElementById("runs-strategy-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(mockApiClient.strategies?.create).toHaveBeenCalledWith(
        "p123",
        expect.any(Object)
      );
    });
  });

  it("should handle optional code gracefully", async () => {
    const onClose = vi.fn();
    const onSuccess = vi.fn();

    render(
      <StrategyCreateModal
        isOpen={true}
        projectId="p1"
        onClose={onClose}
        onSuccess={onSuccess}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-strategy-name-input"
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "My Strategy" } });

    const saveButton = document.getElementById("runs-strategy-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(mockApiClient.strategies?.create).toHaveBeenCalledWith("p1", {
        name: "My Strategy",
        description: undefined,
        code: undefined,
      });
    });
  });
});
