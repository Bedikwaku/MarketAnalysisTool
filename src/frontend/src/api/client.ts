import type { ApiEnvelope, RequestOptions, RunSummary } from "./types";

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly requestId: string;
  public readonly status: number;

  constructor(params: {
    code: string;
    message: string;
    requestId: string;
    status: number;
  }) {
    super(params.message);
    this.code = params.code;
    this.requestId = params.requestId;
    this.status = params.status;
  }
}

export type ApiClient = ReturnType<typeof createApiClient>;

function parseEnvelope<T>(payload: unknown, status: number): T {
  const envelope = payload as ApiEnvelope<T>;
  if (envelope.error) {
    throw new ApiClientError({
      code: envelope.error.code,
      message: envelope.error.message,
      requestId: envelope.meta?.request_id || "",
      status,
    });
  }
  if (envelope.data === null) {
    throw new ApiClientError({
      code: "empty_data",
      message: "API response did not include data",
      requestId: envelope.meta?.request_id || "",
      status,
    });
  }
  return envelope.data;
}

export function createApiClient(params?: {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}) {
  const baseUrl =
    params?.baseUrl ??
    import.meta.env.VITE_BACKEND_BASE_URL ??
    "http://localhost:8000";
  const fetchImpl = params?.fetchImpl ?? fetch;

  async function request<T>(
    path: string,
    options: RequestOptions = {},
  ): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (options.idempotencyKey) {
      headers["Idempotency-Key"] = options.idempotencyKey;
    }

    const response = await fetchImpl(`${baseUrl}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    const payload = await response.json();
    return parseEnvelope<T>(payload, response.status);
  }

  async function health() {
    const response = await fetchImpl(`${baseUrl}/api/v1/health`, {
      method: "GET",
    });
    if (!response.ok) {
      throw new ApiClientError({
        code: "health_unreachable",
        message: "Health endpoint returned non-200 response",
        requestId: "",
        status: response.status,
      });
    }
    return (await response.json()) as { status: string };
  }

  return {
    health,
    projects: {
      list: () =>
        request<Array<{ id: string; name: string }>>("/api/v1/projects"),
      create: (body: { name: string; description?: string }) =>
        request<{ id: string; name: string }>("/api/v1/projects", {
          method: "POST",
          body,
        }),
    },
    strategies: {
      listByProject: (projectId: string) =>
        request<Array<{ id: string; name: string }>>(
          `/api/v1/projects/${projectId}/strategies`,
        ),
      create: (
        projectId: string,
        body: { name: string; description?: string; code?: string },
      ) =>
        request<{ id: string; name: string }>(
          `/api/v1/projects/${projectId}/strategies`,
          {
            method: "POST",
            body,
          },
        ),
    },
    runs: {
      list: (filters?: { projectId?: string; strategyId?: string }) => {
        const query = new URLSearchParams();
        if (filters?.projectId) {
          query.set("project_id", filters.projectId);
        }
        if (filters?.strategyId) {
          query.set("strategy_id", filters.strategyId);
        }
        const suffix = query.size ? `?${query.toString()}` : "";
        return request<RunSummary[]>(`/api/v1/runs${suffix}`);
      },
      create: (body: {
        project_id: string;
        strategy_id: string;
        config: Record<string, unknown>;
      }) =>
        request<RunSummary>("/api/v1/runs", {
          method: "POST",
          body,
          idempotencyKey: crypto.randomUUID(),
        }),
      get: (runId: string) => request<RunSummary>(`/api/v1/runs/${runId}`),
      cancel: (runId: string) =>
        request<RunSummary>(`/api/v1/runs/${runId}/cancel`, { method: "POST" }),
      tearsheet: (runId: string) => request(`/api/v1/runs/${runId}/tearsheet`),
    },
    datasets: {
      list: () =>
        request<Array<{ dataset_id: string; provider: string }>>(
          "/api/v1/datasets",
        ),
      get: (datasetId: string) => request(`/api/v1/datasets/${datasetId}`),
      createIngestion: (body: { provider: string; asset_class: string }) =>
        request("/api/v1/datasets/ingestions", { method: "POST", body }),
    },
    validation: {
      walkForward: (body: { strategy_id: string; windows: number }) =>
        request("/api/v1/validation/walk-forward", { method: "POST", body }),
      leakageCheck: (body: { strategy_id: string }) =>
        request("/api/v1/validation/leakage-check", { method: "POST", body }),
    },
    paper: {
      createAccount: (body: { provider: string; label: string }) =>
        request("/api/v1/paper/accounts", { method: "POST", body }),
      createDeployment: (body: { account_id: string; strategy_id: string }) =>
        request("/api/v1/paper/deployments", {
          method: "POST",
          body,
          idempotencyKey: crypto.randomUUID(),
        }),
      getDrift: (deploymentId: string) =>
        request(`/api/v1/paper/deployments/${deploymentId}/drift`),
    },
  };
}
