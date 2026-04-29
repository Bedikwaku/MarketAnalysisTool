import { FormEvent, useRef, useEffect, useState } from "react";
import { ApiClient, ApiClientError } from "../api/client";
import { validateStrategyName, extractErrorMessage } from "../utils/validation";

type StrategyCreateModalProps = {
  isOpen: boolean;
  projectId: string | null;
  onClose: () => void;
  onSuccess: () => void;
  apiClient: ApiClient;
};

export function StrategyCreateModal({
  isOpen,
  projectId,
  onClose,
  onSuccess,
  apiClient,
}: StrategyCreateModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [fieldError, setFieldError] = useState("");
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => nameInputRef.current?.focus(), 0);
    }
  }, [isOpen]);

  if (!isOpen || !projectId) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError("");

    const nameError = validateStrategyName(name);
    if (nameError) {
      setFieldError(nameError);
      return;
    }

    setIsSaving(true);
    try {
      await apiClient.strategies.create(projectId, {
        name: name.trim(),
        description: description.trim() || undefined,
        code: code.trim() || undefined,
      });
      setName("");
      setDescription("");
      setCode("");
      onSuccess();
      onClose();
    } catch (error) {
      const msg = error instanceof ApiClientError ? error.message : extractErrorMessage(error);
      setFieldError(msg);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      id="runs-strategy-modal"
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        background: "white",
        border: "1px solid #ccc",
        borderRadius: "8px",
        padding: "2rem",
        zIndex: 1000,
        minWidth: "400px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
      }}
    >
      <h3>Create Strategy</h3>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1rem" }}>
        <label>
          Strategy Name
          <input
            id="runs-strategy-name-input"
            ref={nameInputRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSaving}
            style={{ display: "block", width: "100%", padding: "0.5rem" }}
          />
        </label>

        <label>
          Description (optional)
          <textarea
            id="runs-strategy-description-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isSaving}
            style={{ display: "block", width: "100%", padding: "0.5rem", minHeight: "80px" }}
          />
        </label>

        <label>
          Code (optional)
          <textarea
            id="runs-strategy-code-input"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={isSaving}
            style={{ display: "block", width: "100%", padding: "0.5rem", minHeight: "120px", fontFamily: "monospace" }}
            placeholder="Optional strategy code"
          />
        </label>

        {fieldError ? (
          <div id="runs-strategy-form-error" style={{ color: "#d32f2f", fontSize: "0.875rem" }}>
            {fieldError}
          </div>
        ) : null}

        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button id="runs-strategy-save-button" type="submit" disabled={isSaving}>
            {isSaving ? "Saving…" : "Save"}
          </button>
          <button
            id="runs-strategy-cancel-button"
            type="button"
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
