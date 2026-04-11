import { describe, expect, it } from "vitest";

import { createApiClient } from "../src/api/client.js";

describe("api client", () => {
  it("builds list runs query filters", async () => {
    const calls = [];
    const fetchImpl = async (url) => {
      calls.push(url);
      return {
        async json() {
          return { data: [] };
        }
      };
    };

    const client = createApiClient({ baseUrl: "http://localhost:8000", fetchImpl });
    await client.listRuns({ projectId: "p1", strategyId: "s1" });

    expect(calls).toEqual(["http://localhost:8000/api/v1/runs?project_id=p1&strategy_id=s1"]);
  });

  it("throws when API envelope contains error", async () => {
    const fetchImpl = async () => ({
      async json() {
        return {
          data: null,
          error: {
            code: "failed",
            message: "boom"
          }
        };
      }
    });

    const client = createApiClient({ baseUrl: "http://localhost:8000", fetchImpl });

    await expect(client.listRuns()).rejects.toThrow("boom");
  });
});
