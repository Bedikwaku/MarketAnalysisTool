import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { ApiClient, ApiClientError } from "../api/client";
import { AsyncState } from "../components/AsyncState";

type TearsheetRouteProps = {
  apiClient: ApiClient;
};

type TearsheetPayload = {
  run_id: string;
  status: string;
  summary: Record<string, unknown>;
  note?: string;
};

export function TearsheetRoute({ apiClient }: TearsheetRouteProps) {
  const { runId } = useParams();
  const targetRunId = runId ?? "";
  const [payload, setPayload] = useState<TearsheetPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!targetRunId) {
      setPayload(null);
      return;
    }

    let canceled = false;

    async function loadTearsheet() {
      setLoading(true);
      setErrorMessage("");
      try {
        const response = (await apiClient.runs.tearsheet(
          targetRunId,
        )) as TearsheetPayload;
        if (!canceled) {
          setPayload(response);
        }
      } catch (error) {
        if (!canceled) {
          setErrorMessage(toErrorMessage(error));
          setPayload(null);
        }
      } finally {
        if (!canceled) {
          setLoading(false);
        }
      }
    }

    void loadTearsheet();
    return () => {
      canceled = true;
    };
  }, [apiClient.runs, targetRunId]);

  const summaryRows = useMemo(
    () => Object.entries(payload?.summary ?? {}),
    [payload],
  );

  return (
    <section className="panel">
      <h2>Tearsheet</h2>
      <p className="muted">
        Current backend tearsheet payload rendered safely for Sprint 2 shell
        validation.
      </p>
      <AsyncState loading={loading} errorMessage={errorMessage} />

      {!targetRunId ? (
        <p className="muted">Select a run from the comparison screen first.</p>
      ) : null}

      {payload ? (
        <>
          <div style={{ marginBottom: "0.75rem" }}>
            <div>Run ID: {payload.run_id}</div>
            <div>Status: {payload.status}</div>
            {payload.note ? <div className="muted">{payload.note}</div> : null}
          </div>

          {summaryRows.length === 0 ? (
            <p className="muted">No summary metrics available yet.</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th
                    style={{
                      textAlign: "left",
                      borderBottom: "1px solid rgba(19, 32, 49, 0.2)",
                    }}
                  >
                    Metric
                  </th>
                  <th
                    style={{
                      textAlign: "left",
                      borderBottom: "1px solid rgba(19, 32, 49, 0.2)",
                    }}
                  >
                    Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {summaryRows.map(([metric, value]) => (
                  <tr key={metric}>
                    <td style={{ padding: "0.35rem 0" }}>{metric}</td>
                    <td>{String(value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      ) : null}

      <div style={{ marginTop: "1rem" }}>
        <Link to="/compare">Back To Comparison</Link>
      </div>
    </section>
  );
}

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return `${error.code}: ${error.message}`;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Unexpected error";
}
