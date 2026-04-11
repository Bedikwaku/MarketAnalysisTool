export type ApiEnvelope<T> = {
  data: T | null;
  meta: {
    request_id: string;
  };
  error: {
    code: string;
    message: string;
    details?: unknown;
  } | null;
};

export type RequestOptions = {
  method?: "GET" | "POST";
  idempotencyKey?: string;
  body?: unknown;
};

export type RunSummary = {
  id: string;
  project_id: string;
  strategy_id: string;
  status: string;
  dataset_version: string;
  config_hash: string;
  seed: number;
  config: Record<string, unknown>;
  metrics: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};
