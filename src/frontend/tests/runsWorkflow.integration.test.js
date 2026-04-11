import { describe, expect, it } from "vitest";

import { loadRunCards } from "../src/components/runsWorkflow.js";

describe("runs workflow integration", () => {
  it("maps API run payloads into render-ready run cards", async () => {
    const apiClient = {
      async listRuns() {
        return [
          {
            id: "run-2",
            status: "queued",
            dataset_version: "v-2026-04",
            seed: 21
          },
          {
            id: "run-1",
            status: "canceled",
            dataset_version: "v-2026-03",
            seed: 13
          }
        ];
      }
    };

    const cards = await loadRunCards({ apiClient, projectId: "project-1" });

    expect(cards).toEqual([
      {
        id: "run-2",
        status: "queued",
        datasetVersion: "v-2026-04",
        seed: 21
      },
      {
        id: "run-1",
        status: "canceled",
        datasetVersion: "v-2026-03",
        seed: 13
      }
    ]);
  });
});
