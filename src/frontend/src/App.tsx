import { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { createApiClient } from "./api/client";
import { AsyncState } from "./components/AsyncState";
import { AppShell } from "./layout/AppShell";
import { ComparisonRoute } from "./routes/ComparisonRoute";
import { DemoModeRoute } from "./routes/DemoModeRoute";
import { HomeRoute } from "./routes/HomeRoute";
import { RunsWorkflowRoute } from "./routes/RunsWorkflowRoute";
import { TearsheetRoute } from "./routes/TearsheetRoute";

export function App() {
  const apiClient = useMemo(() => createApiClient(), []);
  const [backendStatus, setBackendStatus] = useState("unknown");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let canceled = false;

    async function loadHealth() {
      setLoading(true);
      setErrorMessage("");
      try {
        const result = await apiClient.health();
        if (!canceled) {
          setBackendStatus(result.status);
        }
      } catch (error) {
        if (!canceled) {
          setErrorMessage(
            error instanceof Error ? error.message : "Health check failed",
          );
          setBackendStatus("unreachable");
        }
      } finally {
        if (!canceled) {
          setLoading(false);
        }
      }
    }

    void loadHealth();
    return () => {
      canceled = true;
    };
  }, [apiClient]);

  return (
    <AppShell>
      <AsyncState loading={loading} errorMessage={errorMessage} />
      <Routes>
        <Route path="/" element={<HomeRoute backendStatus={backendStatus} />} />
        <Route
          path="/runs"
          element={<RunsWorkflowRoute apiClient={apiClient} />}
        />
        <Route
          path="/compare"
          element={<ComparisonRoute apiClient={apiClient} />}
        />
        <Route
          path="/tearsheet/:runId"
          element={<TearsheetRoute apiClient={apiClient} />}
        />
        <Route path="/demo" element={<DemoModeRoute apiClient={apiClient} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
