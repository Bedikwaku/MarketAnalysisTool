import type {
  ApiEnvelope,
  DemoMarketFillMethod,
  DemoMarketField,
  DemoMarketInterval,
  DemoMarketRange,
  DemoMarketSeriesResponse,
  RequestOptions,
  RunSummary,
} from "./types";
import { logDebug, logError, logInfo, logWarn } from "../logging";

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

function createRequestId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function responseHeaderValue(response: Response, key: string): string {
  const headers = (response as Partial<Response>).headers;
  if (!headers || typeof headers.get !== "function") {
    return "";
  }
  return headers.get(key) || "";
}

function networkError(baseUrl: string, cause: unknown): ApiClientError {
  const reason =
    cause instanceof Error ? cause.message : "Unknown network error";
  return new ApiClientError({
    code: "network_error",
    message: `Failed to reach backend at ${baseUrl}. ${reason}`,
    requestId: "",
    status: 0,
  });
}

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
  requestTimeoutMs?: number;
}) {
  const baseUrl =
    params?.baseUrl ??
    import.meta.env.VITE_BACKEND_BASE_URL ??
    "http://localhost:8000";
  const fetchImpl = params?.fetchImpl ?? fetch;
  const envTimeoutRaw = import.meta.env.VITE_BACKEND_REQUEST_TIMEOUT_MS ?? "";
  const envTimeout = Number.parseInt(envTimeoutRaw, 10);
  const requestTimeoutMs =
    params?.requestTimeoutMs ??
    (Number.isFinite(envTimeout) && envTimeout > 0 ? envTimeout : 8000);

  async function fetchWithTimeout(
    url: string,
    init: RequestInit,
    metadata: { requestId: string; method: string; path: string },
  ): Promise<Response> {
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    const started = performance.now();

    logDebug("api_request_started", {
      request_id: metadata.requestId,
      method: metadata.method,
      path: metadata.path,
      timeout_ms: requestTimeoutMs,
    });

    try {
      const response = await Promise.race<Response>([
        fetchImpl(url, {
          ...init,
          signal: controller.signal,
        }),
        new Promise<Response>((_, reject) => {
          timeoutHandle = setTimeout(() => {
            controller.abort();
            reject(new Error(`Request timed out after ${requestTimeoutMs}ms`));
          }, requestTimeoutMs);
        }),
      ]);

      const durationMs = Math.round(performance.now() - started);
      logInfo("api_request_completed", {
        request_id: metadata.requestId,
        backend_request_id: responseHeaderValue(response, "x-request-id"),
        method: metadata.method,
        path: metadata.path,
        status: response.status,
        duration_ms: durationMs,
      });
      return response;
    } catch (error) {
      const durationMs = Math.round(performance.now() - started);
      logError("api_request_failed", {
        request_id: metadata.requestId,
        method: metadata.method,
        path: metadata.path,
        duration_ms: durationMs,
        reason: error instanceof Error ? error.message : "Unknown error",
      });
      throw networkError(baseUrl, error);
    } finally {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }
    }
  }

  async function request<T>(
    path: string,
    options: RequestOptions = {},
  ): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-Request-ID": createRequestId(),
    };
    if (options.idempotencyKey) {
      headers["Idempotency-Key"] = options.idempotencyKey;
    }
    const method = options.method ?? "GET";

    const response = await fetchWithTimeout(
      `${baseUrl}${path}`,
      {
        method,
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
      },
      { requestId: headers["X-Request-ID"], method, path },
    );

    const payload = await response.json();
    try {
      return parseEnvelope<T>(payload, response.status);
    } catch (error) {
      logWarn("api_response_rejected", {
        request_id: headers["X-Request-ID"],
        backend_request_id: responseHeaderValue(response, "x-request-id"),
        method,
        path,
        status: response.status,
        reason: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    }
  }

  async function health() {
    const requestId = createRequestId();
    const method = "GET";
    const path = "/api/v1/health";
    const response = await fetchWithTimeout(
      `${baseUrl}${path}`,
      {
        method,
        headers: {
          "X-Request-ID": requestId,
        },
      },
      { requestId, method, path },
    );

    if (!response.ok) {
      logWarn("api_health_non_200", {
        request_id: requestId,
        backend_request_id: responseHeaderValue(response, "x-request-id"),
        status: response.status,
      });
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
    demo: {
      marketSeries: (params: {
        symbols: string[];
        field?: DemoMarketField;
        range?: DemoMarketRange;
        interval?: DemoMarketInterval;
        fillMethod?: DemoMarketFillMethod;
      }) => {
        const query = new URLSearchParams();
        query.set("mode", "demo");
        query.set("symbols", params.symbols.join(","));
        if (params.field) {
          query.set("field", params.field);
        }
        if (params.range) {
          query.set("range", params.range);
        }
        if (params.interval) {
          query.set("interval", params.interval);
        }
        if (params.fillMethod) {
          query.set("fill_method", params.fillMethod);
        }
        return request<DemoMarketSeriesResponse>(
          `/api/v1/market/series?${query.toString()}`,
        );
      },
    },
  };
}
