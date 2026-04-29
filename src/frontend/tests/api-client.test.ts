import { describe, expect, it, vi } from "vitest";

import { ApiClientError, createApiClient } from "../src/api/client";

function buildEnvelope<T>(data: T) {
  return {
    data,
    meta: { request_id: "req-1" },
    error: null,
  };
}

describe("api client envelope parsing", () => {
  it("returns data for success envelopes", async () => {
    const fetchImpl = vi.fn(async () => ({
      status: 200,
      ok: true,
      async json() {
        return buildEnvelope([{ id: "p1", name: "Project 1" }]);
      },
    }));

    const client = createApiClient({
      baseUrl: "http://localhost:8000",
      fetchImpl: fetchImpl as never,
    });
    const projects = await client.projects.list();

    expect(projects).toEqual([{ id: "p1", name: "Project 1" }]);
    expect(fetchImpl).toHaveBeenCalledWith(
      "http://localhost:8000/api/v1/projects",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          "X-Request-ID": expect.any(String),
        }),
        body: undefined,
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it("throws ApiClientError for error envelopes", async () => {
    const fetchImpl = vi.fn(async () => ({
      status: 404,
      ok: false,
      async json() {
        return {
          data: null,
          meta: { request_id: "req-404" },
          error: {
            code: "project_not_found",
            message: "Project was not found",
          },
        };
      },
    }));

    const client = createApiClient({
      baseUrl: "http://localhost:8000",
      fetchImpl: fetchImpl as never,
    });

    await expect(client.projects.list()).rejects.toBeInstanceOf(ApiClientError);
    await expect(client.projects.list()).rejects.toMatchObject({
      code: "project_not_found",
      requestId: "req-404",
      status: 404,
    });
  });

  it("throws network_error when fetch fails before response", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });

    const client = createApiClient({
      baseUrl: "http://localhost:8000",
      fetchImpl: fetchImpl as never,
    });

    await expect(client.projects.list()).rejects.toMatchObject({
      code: "network_error",
      status: 0,
    });
  });

  it("throws network_error when request times out", async () => {
    vi.useFakeTimers();
    try {
      const fetchImpl = vi.fn(() => new Promise<Response>(() => {}));

      const client = createApiClient({
        baseUrl: "http://localhost:8000",
        fetchImpl: fetchImpl as never,
        requestTimeoutMs: 50,
      });

      const pending = client.projects.list();
      const assertion = expect(pending).rejects.toMatchObject({
        code: "network_error",
        status: 0,
      });

      await vi.advanceTimersByTimeAsync(60);
      await assertion;
    } finally {
      vi.useRealTimers();
    }
  });

  it("builds demo market series query params", async () => {
    const fetchImpl = vi.fn(async () => ({
      status: 200,
      ok: true,
      async json() {
        return buildEnvelope({
          field: "close",
          range: "1Y",
          interval: "1d",
          series: [],
          warnings: [],
        });
      },
    }));

    const client = createApiClient({
      baseUrl: "http://localhost:8000",
      fetchImpl: fetchImpl as never,
    });

    await client.demo.marketSeries({
      symbols: ["SPY", "BTC-USD"],
      field: "close",
      range: "3M",
      interval: "1d",
    });

    expect(fetchImpl).toHaveBeenCalledWith(
      "http://localhost:8000/api/v1/market/series?mode=demo&symbols=SPY%2CBTC-USD&field=close&range=3M&interval=1d",
      expect.objectContaining({
        method: "GET",
      }),
    );
  });
});
