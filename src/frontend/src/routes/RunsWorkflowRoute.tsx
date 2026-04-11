import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { ApiClient, ApiClientError } from "../api/client";
import type { RunSummary } from "../api/types";
import { AsyncState } from "../components/AsyncState";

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

    const parsedSeed = Number.parseInt(seedInput, 10);
    if (Number.isNaN(parsedSeed)) {
      setFormError("Seed must be an integer.");
      return;
    }

    setCreatingRun(true);
    try {
      const created = await apiClient.runs.create({
        project_id: selectedProjectId,
        strategy_id: selectedStrategyId,
        config: {
          seed: parsedSeed,
          dataset_version: datasetVersionInput || "v-ui-default",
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
      {formError ? <div className="error-box">{formError}</div> : null}

      <form
        onSubmit={onCreateRun}
        style={{ display: "grid", gap: "0.75rem", marginBottom: "1rem" }}
      >
        <label>
          Project
          <select
            aria-label="Project selector"
            value={selectedProjectId}
            onChange={(event) => setSelectedProjectId(event.target.value)}
            style={{ display: "block", width: "100%" }}
          >
            <option value="">Select project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Strategy
          <select
            aria-label="Strategy selector"
            value={selectedStrategyId}
            onChange={(event) => setSelectedStrategyId(event.target.value)}
            style={{ display: "block", width: "100%" }}
          >
            <option value="">Select strategy</option>
            {strategies.map((strategy) => (
              <option key={strategy.id} value={strategy.id}>
                {strategy.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Dataset version
          <input
            aria-label="Dataset version"
            value={datasetVersionInput}
            onChange={(event) => setDatasetVersionInput(event.target.value)}
          />
        </label>

        <label>
          Seed
          <input
            aria-label="Seed"
            value={seedInput}
            onChange={(event) => setSeedInput(event.target.value)}
          />
        </label>

        <button type="submit" disabled={creatingRun}>
          {creatingRun ? "Creating..." : "Create Run"}
        </button>
      </form>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}
      >
        <section>
          <h3>Run Status List</h3>
          {runs.length === 0 ? <p className="muted">No runs yet.</p> : null}
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "grid",
              gap: "0.5rem",
            }}
          >
            {runs.map((run) => (
              <li key={run.id}>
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

        <section>
          <h3>Run Detail</h3>
          <AsyncState loading={loadingRunDetail} />
          {!selectedRun && !loadingRunDetail ? (
            <p className="muted">Select a run to view detail.</p>
          ) : null}
          {selectedRun ? (
            <div style={{ display: "grid", gap: "0.5rem" }}>
              <div>Run ID: {selectedRun.id}</div>
              <div>Status: {selectedRun.status}</div>
              <div>Dataset version: {selectedRun.dataset_version}</div>
              <div>Seed: {selectedRun.seed}</div>
              <div>Config hash: {selectedRun.config_hash.slice(0, 12)}...</div>
              <button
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
