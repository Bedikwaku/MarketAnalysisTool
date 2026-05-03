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

export type DemoMarketField = "open" | "close" | "volume";

export type DemoMarketFillMethod = "backfill" | "forward_fill" | "midpoint";

export type DemoMarketRange = "1M" | "3M" | "6M" | "1Y" | "3Y" | "5Y" | "ALL";

export type DemoMarketInterval = "1d";

export type DemoMarketPoint = {
  date: string;
  value?: number | null;
  open?: number | null;
  high?: number | null;
  low?: number | null;
  close?: number | null;
  volume?: number | null;
};

export type DemoMarketSeriesItem = {
  symbol: string;
  display_name: string;
  currency: string;
  provider: string;
  points: DemoMarketPoint[];
  metadata: {
    requested_field: DemoMarketField;
    served_field: DemoMarketField;
    point_count: number;
    lag_days: number;
    partial: boolean;
  };
};

export type DemoMarketWarning = {
  symbol: string;
  code: string;
  message: string;
};

export type DemoMarketSeriesResponse = {
  field: DemoMarketField;
  range: DemoMarketRange;
  interval: DemoMarketInterval;
  fill_method?: DemoMarketFillMethod;
  series: DemoMarketSeriesItem[];
  warnings: DemoMarketWarning[];
};
