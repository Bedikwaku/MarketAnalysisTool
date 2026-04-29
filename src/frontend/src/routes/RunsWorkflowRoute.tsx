import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { ApiClient, ApiClientError } from "../api/client";
import type { RunSummary } from "../api/types";
import { AsyncState } from "../components/AsyncState";
import { ProjectCreateModal } from "../components/ProjectCreateModal";
import { StrategyCreateModal } from "../components/StrategyCreateModal";
import { validateSeed, validateDatasetVersion } from "../utils/validation";

type RunsWorkflowRouteProps = {
  apiClient: ApiClient;
};

const ALLOWED_CANCEL = new Set(["created", "queued", "running"]);

export function RunsWorkflowRoute({ apiClient }: RunsWorkflowRouteProps) {
  const [projects, setProjects] = useState<Array<{ id: string; name: string }>>(
    [],
  );
  const [strategies, setStrategies] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [runs, setRuns] = useState<RunSummary[]>([]);

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [selectedStrategyId, setSelectedStrategyId] = useState("");
  const [seedInput, setSeedInput] = useState("42");
  const [datasetVersionInput, setDatasetVersionInput] =
    useState("v-ui-default");

  const [selectedRunId, setSelectedRunId] = useState("");
  const [runDetail, setRunDetail] = useState<RunSummary | null>(null);

  const [loadingProjects, setLoadingProjects] = useState(false);
  const [loadingStrategies, setLoadingStrategies] = useState(false);
  const [loadingRuns, setLoadingRuns] = useState(false);
  const [loadingRunDetail, setLoadingRunDetail] = useState(false);
  const [creatingRun, setCreatingRun] = useState(false);
  const [cancelingRun, setCancelingRun] = useState(false);

  const [formError, setFormError] = useState("");
  const [apiError, setApiError] = useState("");

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [strategyModalOpen, setStrategyModalOpen] = useState(false);

  const selectedRun = useMemo(
    () => runs.find((run) => run.id === selectedRunId) || runDetail,
    [runs, runDetail, selectedRunId],
  );
  const canCancelSelectedRun = selectedRun
    ? ALLOWED_CANCEL.has(selectedRun.status)
    : false;

  const refreshProjects = useCallback(async () => {
    setLoadingProjects(true);
    setApiError("");
    try {
      const payload = await apiClient.projects.list();
      setProjects(payload);
      if (!selectedProjectId && payload.length) {
        setSelectedProjectId(payload[0].id);
      }
    } catch (error) {
      setApiError(errorMessage(error));
    } finally {
      setLoadingProjects(false);
    }
  }, [apiClient.projects, selectedProjectId]);

  const refreshStrategies = useCallback(
    async (projectId: string) => {
      setLoadingStrategies(true);
      setApiError("");
      try {
        const payload = await apiClient.strategies.listByProject(projectId);
        setStrategies(payload);
        if (!payload.find((item) => item.id === selectedStrategyId)) {
          setSelectedStrategyId(payload[0]?.id ?? "");
        }
      } catch (error) {
        setApiError(errorMessage(error));
      } finally {
        setLoadingStrategies(false);
      }
    },
    [apiClient.strategies, selectedStrategyId],
  );

  const refreshRuns = useCallback(async () => {
    setLoadingRuns(true);
    setApiError("");
    try {
      const payload = await apiClient.runs.list();
      setRuns(payload);
      if (!selectedRunId && payload.length) {
        setSelectedRunId(payload[0].id);
      }
    } catch (error) {
      setApiError(errorMessage(error));
    } finally {
      setLoadingRuns(false);
    }
  }, [apiClient.runs, selectedRunId]);

  const loadRunDetail = useCallback(
    async (runId: string) => {
      setLoadingRunDetail(true);
      setApiError("");
      try {
        const payload = await apiClient.runs.get(runId);
        setRunDetail(payload);
      } catch (error) {
        setApiError(errorMessage(error));
      } finally {
        setLoadingRunDetail(false);
      }
    },
    [apiClient.runs],
  );

  useEffect(() => {
    void refreshProjects();
    void refreshRuns();
  }, [refreshProjects, refreshRuns]);

  useEffect(() => {
    if (!selectedProjectId) {
      setStrategies([]);
      setSelectedStrategyId("");
      return;
    }
    void refreshStrategies(selectedProjectId);
  }, [refreshStrategies, selectedProjectId]);

  useEffect(() => {
    if (!selectedRunId) {
      setRunDetail(null);
      return;
    }
    void loadRunDetail(selectedRunId);
  }, [loadRunDetail, selectedRunId]);

  async function onCreateRun(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setApiError("");

    if (!selectedProjectId || !selectedStrategyId) {
      setFormError("Project and strategy are required.");
      return;
    }

    const seedError = validateSeed(seedInput);
    if (seedError) {
      setFormError(seedError);
      return;
    }

    const datasetVersionError = validateDatasetVersion(datasetVersionInput);
    if (datasetVersionError) {
      setFormError(datasetVersionError);
      return;
    }

    setCreatingRun(true);
    try {
      const created = await apiClient.runs.create({
        project_id: selectedProjectId,
        strategy_id: selectedStrategyId,
        config: {
          seed: Number.parseInt(seedInput, 10),
          dataset_version: datasetVersionInput,
        },
      });
      await refreshRuns();
      setSelectedRunId(created.id);
      setRunDetail(created);
    } catch (error) {
      setApiError(errorMessage(error));
    } finally {
      setCreatingRun(false);
    }
  }

  async function onCancelSelectedRun() {
    if (!selectedRun) {
      return;
    }
    setCancelingRun(true);
    setApiError("");
    try {
      const canceled = await apiClient.runs.cancel(selectedRun.id);
      setRunDetail(canceled);
      await refreshRuns();
    } catch (error) {
      setApiError(errorMessage(error));
    } finally {
      setCancelingRun(false);
    }
  }

  return (
    <div className="panel">
      <h2>Runs Workflow</h2>
      <p className="muted">
        Create research runs, monitor status, and cancel in-flight runs.
      </p>

      <AsyncState
        loading={loadingProjects || loadingStrategies || loadingRuns}
        errorMessage={apiError}
      />
      {formError ? (
        <div id="runs-form-error" className="error-box">
          {formError}
        </div>
      ) : null}

      <form
        onSubmit={onCreateRun}
        style={{ display: "grid", gap: "0.75rem", marginBottom: "1rem" }}
      >
        <div id="runs-selectors-section" style={{ display: "grid", gap: "0.75rem" }}>
          <div id="runs-project-selector-wrapper">
            <label htmlFor="runs-project-selector">
              Project
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <select
                  id="runs-project-selector"
                  aria-label="Project selector"
                  value={selectedProjectId}
                  onChange={(event) => setSelectedProjectId(event.target.value)}
                  style={{ display: "block", flex: 1 }}
                >
                  <option value="">Select project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
                <button
                  id="runs-project-new-button"
                  type="button"
                  onClick={() => setProjectModalOpen(true)}
                  title="Create new project"
                >
                  + New
                </button>
              </div>
            </label>
          </div>

          <div id="runs-strategy-selector-wrapper">
            <label htmlFor="runs-strategy-selector">
              Strategy
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <select
                  id="runs-strategy-selector"
                  aria-label="Strategy selector"
                  value={selectedStrategyId}
                  onChange={(event) => setSelectedStrategyId(event.target.value)}
                  style={{ display: "block", flex: 1 }}
                  disabled={!selectedProjectId}
                >
                  <option value="">Select strategy</option>
                  {strategies.map((strategy) => (
                    <option key={strategy.id} value={strategy.id}>
                      {strategy.name}
                    </option>
                  ))}
                </select>
                <button
                  id="runs-strategy-new-button"
                  type="button"
                  onClick={() => setStrategyModalOpen(true)}
                  disabled={!selectedProjectId}
                  title="Create new strategy"
                >
                  + New
                </button>
              </div>
            </label>
          </div>

          <div id="runs-dataset-version-wrapper">
            <label htmlFor="runs-dataset-version-input">
              Dataset version
              <input
                id="runs-dataset-version-input"
                aria-label="Dataset version"
                value={datasetVersionInput}
                onChange={(event) => setDatasetVersionInput(event.target.value)}
                style={{ display: "block", width: "100%" }}
              />
            </label>
          </div>

          <div id="runs-seed-wrapper">
            <label htmlFor="runs-seed-input">
              Seed
              <input
                id="runs-seed-input"
                aria-label="Seed"
                value={seedInput}
                onChange={(event) => setSeedInput(event.target.value)}
                style={{ display: "block", width: "100%" }}
              />
            </label>
          </div>
        </div>

        <button
          id="runs-create-run-button"
          type="submit"
          disabled={creatingRun}
        >
          {creatingRun ? "Creating..." : "Create Run"}
        </button>
      </form>

      <div
        id="runs-main-content"
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}
      >
        <section id="runs-list-section">
          <h3>Run Status List</h3>
          {runs.length === 0 ? (
            <p id="runs-empty-state" className="muted">
              No runs yet.
            </p>
          ) : null}
          <ul
            id="runs-list"
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "grid",
              gap: "0.5rem",
            }}
          >
            {runs.map((run) => (
              <li id={`runs-run-item-${run.id}`} key={run.id}>
                <button
                  type="button"
                  onClick={() => setSelectedRunId(run.id)}
                  style={{ width: "100%", textAlign: "left" }}
                >
                  <strong>{run.id.slice(0, 8)}</strong> - {run.status}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section id="runs-detail-section">
          <h3>Run Detail</h3>
          <AsyncState loading={loadingRunDetail} />
          {!selectedRun && !loadingRunDetail ? (
            <p id="runs-detail-empty-state" className="muted">
              Select a run to view detail.
            </p>
          ) : null}
          {selectedRun ? (
            <div id="runs-detail-content" style={{ display: "grid", gap: "0.5rem" }}>
              <div id="runs-detail-id">Run ID: {selectedRun.id}</div>
              <div id="runs-detail-status">Status: {selectedRun.status}</div>
              <div id="runs-detail-dataset-version">
                Dataset version: {selectedRun.dataset_version}
              </div>
              <div id="runs-detail-seed">Seed: {selectedRun.seed}</div>
              <div id="runs-detail-config-hash">
                Config hash: {selectedRun.config_hash.slice(0, 12)}...
              </div>
              <button
                id="runs-cancel-button"
                type="button"
                onClick={onCancelSelectedRun}
                disabled={!canCancelSelectedRun || cancelingRun}
              >
                {cancelingRun ? "Canceling..." : "Cancel Run"}
              </button>
            </div>
          ) : null}
        </section>
      </div>

      <ProjectCreateModal
        isOpen={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onSuccess={refreshProjects}
        apiClient={apiClient}
      />

      <StrategyCreateModal
        isOpen={strategyModalOpen}
        projectId={selectedProjectId || null}
        onClose={() => setStrategyModalOpen(false)}
        onSuccess={() => {
          void refreshStrategies(selectedProjectId);
        }}
        apiClient={apiClient}
      />
    </div>
  );
}

function errorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return `${error.code}: ${error.message}`;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Unexpected error";
}
