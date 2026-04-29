import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ProjectCreateModal } from "../../src/components/ProjectCreateModal";
import type { ApiClient } from "../../src/api/client";

const mockApiClient: Partial<ApiClient> = {
  projects: {
    create: vi.fn(async (body) => ({
      id: "p1",
      name: body.name,
      description: body.description,
    })),
  } as any,
};

describe("ProjectCreateModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should not render when not open", () => {
    render(
      <ProjectCreateModal
        isOpen={false}
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    expect(document.getElementById("runs-project-modal")).not.toBeInTheDocument();
  });

  it("should render when open", () => {
    render(
      <ProjectCreateModal
        isOpen={true}
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    expect(document.getElementById("runs-project-modal")).toBeInTheDocument();
  });

  it("should have all required stable IDs", () => {
    render(
      <ProjectCreateModal
        isOpen={true}
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    expect(document.getElementById("runs-project-name-input")).toBeTruthy();
    expect(document.getElementById("runs-project-description-input")).toBeTruthy();
    expect(document.getElementById("runs-project-save-button")).toBeTruthy();
    expect(document.getElementById("runs-project-cancel-button")).toBeTruthy();
  });

  it("should focus name input when opened", async () => {
    const { rerender } = render(
      <ProjectCreateModal
        isOpen={false}
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    rerender(
      <ProjectCreateModal
        isOpen={true}
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    await waitFor(() => {
      expect(document.getElementById("runs-project-name-input")).toBe(
        document.activeElement
      );
    });
  });

  it("should validate project name on submit", async () => {
    const onSuccess = vi.fn();
    render(
      <ProjectCreateModal
        isOpen={true}
        onClose={() => {}}
        onSuccess={onSuccess}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const saveButton = document.getElementById("runs-project-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(
        document.getElementById("runs-project-form-error")
      ).toBeInTheDocument();
    });

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("should reject names exceeding 128 characters", async () => {
    const onSuccess = vi.fn();
    render(
      <ProjectCreateModal
        isOpen={true}
        onClose={() => {}}
        onSuccess={onSuccess}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-project-name-input"
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "a".repeat(129) } });

    const saveButton = document.getElementById("runs-project-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(
        document.getElementById("runs-project-form-error")
      ).toBeInTheDocument();
    });

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("should create project with valid name", async () => {
    const onClose = vi.fn();
    const onSuccess = vi.fn();

    render(
      <ProjectCreateModal
        isOpen={true}
        onClose={onClose}
        onSuccess={onSuccess}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-project-name-input"
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "My Project" } });

    const saveButton = document.getElementById("runs-project-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(mockApiClient.projects?.create).toHaveBeenCalledWith({
        name: "My Project",
        description: undefined,
      });
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("should create project with description", async () => {
    const onClose = vi.fn();
    const onSuccess = vi.fn();

    render(
      <ProjectCreateModal
        isOpen={true}
        onClose={onClose}
        onSuccess={onSuccess}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-project-name-input"
    ) as HTMLInputElement;
    const descInput = document.getElementById(
      "runs-project-description-input"
    ) as HTMLTextAreaElement;

    fireEvent.change(nameInput, { target: { value: "My Project" } });
    fireEvent.change(descInput, { target: { value: "A great project" } });

    const saveButton = document.getElementById("runs-project-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(mockApiClient.projects?.create).toHaveBeenCalledWith({
        name: "My Project",
        description: "A great project",
      });
    });
  });

  it("should show error when API fails", async () => {
    (mockApiClient.projects?.create as any).mockRejectedValueOnce(
      new Error("API Error")
    );

    render(
      <ProjectCreateModal
        isOpen={true}
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-project-name-input"
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "My Project" } });

    const saveButton = document.getElementById("runs-project-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      const errorElement = document.getElementById(
        "runs-project-form-error"
      );
      expect(errorElement?.textContent).toContain("API Error");
    });
  });

  it("should call onClose when cancel button clicked", async () => {
    const onClose = vi.fn();

    render(
      <ProjectCreateModal
        isOpen={true}
        onClose={onClose}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const cancelButton = document.getElementById("runs-project-cancel-button");
    fireEvent.click(cancelButton!);

    expect(onClose).toHaveBeenCalled();
  });

  it("should disable buttons while saving", async () => {
    (mockApiClient.projects?.create as any).mockImplementationOnce(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                id: "p1",
                name: "My Project",
              }),
            100
          )
        )
    );

    render(
      <ProjectCreateModal
        isOpen={true}
        onClose={() => {}}
        onSuccess={() => {}}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-project-name-input"
    ) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "My Project" } });

    const saveButton = document.getElementById(
      "runs-project-save-button"
    ) as HTMLButtonElement;
    const cancelButton = document.getElementById(
      "runs-project-cancel-button"
    ) as HTMLButtonElement;
    const nameInputEl = document.getElementById(
      "runs-project-name-input"
    ) as HTMLInputElement;

    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(saveButton.disabled).toBe(true);
      expect(cancelButton.disabled).toBe(true);
      expect(nameInputEl.disabled).toBe(true);
    });
  });

  it("should trim whitespace from name and description", async () => {
    const onClose = vi.fn();
    const onSuccess = vi.fn();

    render(
      <ProjectCreateModal
        isOpen={true}
        onClose={onClose}
        onSuccess={onSuccess}
        apiClient={mockApiClient as ApiClient}
      />
    );

    const nameInput = document.getElementById(
      "runs-project-name-input"
    ) as HTMLInputElement;
    const descInput = document.getElementById(
      "runs-project-description-input"
    ) as HTMLTextAreaElement;

    fireEvent.change(nameInput, { target: { value: "  My Project  " } });
    fireEvent.change(descInput, { target: { value: "  A great project  " } });

    const saveButton = document.getElementById("runs-project-save-button");
    fireEvent.click(saveButton!);

    await waitFor(() => {
      expect(mockApiClient.projects?.create).toHaveBeenCalledWith({
        name: "My Project",
        description: "A great project",
      });
    });
  });
});
