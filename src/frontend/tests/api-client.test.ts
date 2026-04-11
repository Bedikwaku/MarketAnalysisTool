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
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        body: undefined,
      },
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
});
