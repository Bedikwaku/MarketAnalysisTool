import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { ApiClient, ApiClientError } from "../api/client";
import type { RunSummary } from "../api/types";
import { AsyncState } from "../components/AsyncState";
import { MetricCard } from "../components/MetricCard";
import { MetricsTable } from "../components/MetricsTable";

type ComparisonRouteProps = {
  apiClient: ApiClient;
};

export function ComparisonRoute({ apiClient }: ComparisonRouteProps) {
  const [runs, setRuns] = useState<RunSummary[]>([]);
  const [leftRunId, setLeftRunId] = useState("");
  const [rightRunId, setRightRunId] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let canceled = false;

    async function loadRuns() {
      setLoading(true);
      setErrorMessage("");
      try {
        const payload = await apiClient.runs.list();
        if (canceled) {
          return;
        }
        setRuns(payload);
        setLeftRunId(payload[0]?.id ?? "");
        setRightRunId(payload[1]?.id ?? payload[0]?.id ?? "");
      } catch (error) {
        if (!canceled) {
          setErrorMessage(errorToMessage(error));
        }
      } finally {
        if (!canceled) {
          setLoading(false);
        }
      }
    }

    void loadRuns();
    return () => {
      canceled = true;
    };
  }, [apiClient.runs]);

  const leftRun = useMemo(
    () => runs.find((run) => run.id === leftRunId) ?? null,
    [runs, leftRunId],
  );
  const rightRun = useMemo(
    () => runs.find((run) => run.id === rightRunId) ?? null,
    [runs, rightRunId],
  );

  const metricRows = useMemo(() => {
    const keys = new Set<string>();
    Object.keys(leftRun?.metrics ?? {}).forEach((key) => keys.add(key));
    Object.keys(rightRun?.metrics ?? {}).forEach((key) => keys.add(key));

    if (!keys.size) {
      ["return_pct", "sharpe", "max_drawdown_pct"].forEach((key) =>
        keys.add(key),
      );
    }

    return [...keys].map((key) => ({
      key,
      leftValue: formatMetricValue(leftRun?.metrics?.[key]),
      rightValue: formatMetricValue(rightRun?.metrics?.[key]),
    }));
  }, [leftRun, rightRun]);

  return (
    <section className="panel">
      <h2>Run Comparison</h2>
      <p className="muted">
        Select two runs to compare status and key metrics side by side.
      </p>

      <AsyncState loading={loading} errorMessage={errorMessage} />

      {!loading && runs.length < 2 ? (
        <p className="muted">At least two runs are required for comparison.</p>
      ) : null}

      {runs.length >= 2 ? (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0.75rem",
              marginBottom: "1rem",
            }}
          >
            <label>
              Left run
              <select
                value={leftRunId}
                onChange={(event) => setLeftRunId(event.target.value)}
              >
                {runs.map((run) => (
                  <option key={run.id} value={run.id}>
                    {run.id}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Right run
              <select
                value={rightRunId}
                onChange={(event) => setRightRunId(event.target.value)}
              >
                {runs.map((run) => (
                  <option key={run.id} value={run.id}>
                    {run.id}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: "0.75rem",
              marginBottom: "1rem",
            }}
          >
            <MetricCard label="Left Status" value={leftRun?.status ?? "n/a"} />
            <MetricCard
              label="Right Status"
              value={rightRun?.status ?? "n/a"}
            />
            <MetricCard
              label="Left Seed"
              value={leftRun ? String(leftRun.seed) : "n/a"}
            />
            <MetricCard
              label="Right Seed"
              value={rightRun ? String(rightRun.seed) : "n/a"}
            />
          </div>

          <MetricsTable
            title="Metric Comparison"
            leftRunLabel={leftRun?.id ?? "Left"}
            rightRunLabel={rightRun?.id ?? "Right"}
            metrics={metricRows}
          />

          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              gap: "0.75rem",
              flexWrap: "wrap",
            }}
          >
            {leftRun ? (
              <Link to={`/tearsheet/${leftRun.id}`}>Open Left Tearsheet</Link>
            ) : null}
            {rightRun ? (
              <Link to={`/tearsheet/${rightRun.id}`}>Open Right Tearsheet</Link>
            ) : null}
          </div>
        </>
      ) : null}
    </section>
  );
}

function formatMetricValue(value: unknown): string {
  if (typeof value === "number") {
    return Number.isInteger(value) ? `${value}` : value.toFixed(4);
  }
  if (value === null || value === undefined) {
    return "n/a";
  }
  return String(value);
}

function errorToMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return `${error.code}: ${error.message}`;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Unexpected error";
}
