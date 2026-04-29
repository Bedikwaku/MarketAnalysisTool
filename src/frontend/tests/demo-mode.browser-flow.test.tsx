import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "../src/App";

function jsonResponse(status: number, payload: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
    headers: {
      get: () => "test-backend-request-id",
    },
  } as Response;
}

function marketSeriesPayload(params: {
  symbols: string[];
  field?: string;
  range?: string;
}) {
  const { symbols, field, range } = params;
  return {
    error: null,
    meta: { request_id: "test-request-id" },
    data: {
      field: field ?? "close",
      range: range ?? "1Y",
      interval: "1d",
      series: symbols.map((symbol, index) => ({
        symbol,
        display_name: symbol,
        currency: "USD",
        provider: "yahoo",
        points: [
          { date: "2026-01-01", value: 90 + index * 5 },
          { date: "2026-01-02", value: 92 + index * 5 },
          { date: "2026-01-03", value: 95 + index * 5 },
        ],
        metadata: {
          requested_field: field ?? "close",
          served_field: field ?? "close",
          point_count: 3,
          lag_days: 2,
          partial: false,
        },
      })),
      warnings: [],
    },
  };
}

const originalFetch = globalThis.fetch;

beforeEach(() => {
  globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.endsWith("/api/v1/health")) {
      return jsonResponse(200, { status: "ok" });
    }
    if (url.includes("/api/v1/market/series")) {
      const parsedUrl = new URL(url);
      const symbols = parsedUrl.searchParams.get("symbols")?.split(",") ?? [];
      const field = parsedUrl.searchParams.get("field") ?? undefined;
      const range = parsedUrl.searchParams.get("range") ?? undefined;
      return jsonResponse(200, marketSeriesPayload({ symbols, field, range }));
    }
    return jsonResponse(404, {
      error: { code: "not_found", message: "Not Found" },
      meta: { request_id: "missing" },
    });
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.clearAllMocks();
});

describe("demo mode browser-driver flow", () => {
  it("navigates to demo mode, renders two assets, and updates range", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Demo Mode" }));

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Demo Mode" }),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /SPY/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Bitcoin/i }));

    await waitFor(() => {
      const marketRequests = (
        globalThis.fetch as ReturnType<typeof vi.fn>
      ).mock.calls.filter(([input]) =>
        String(input).includes("/api/v1/market/series"),
      );
      const matchingRequest = marketRequests.find(([requestUrl]) => {
        const parsedUrl = new URL(String(requestUrl));
        return parsedUrl.searchParams.get("symbols") === "SPY,BTC-USD";
      });

      expect(matchingRequest).toBeDefined();
      if (matchingRequest) {
        const [requestUrl, requestInit] = matchingRequest;
        const parsedUrl = new URL(String(requestUrl));
        expect(parsedUrl.pathname).toBe("/api/v1/market/series");
        expect(parsedUrl.searchParams.get("mode")).toBe("demo");
        expect(parsedUrl.searchParams.get("symbols")).toBe("SPY,BTC-USD");
        expect((requestInit as RequestInit | undefined)?.headers).toMatchObject(
          {
            "Content-Type": "application/json",
            "X-Request-ID": expect.any(String),
          },
        );
      }
    });

    fireEvent.click(screen.getByRole("button", { name: "3M" }));

    await waitFor(() => {
      const marketRequests = (
        globalThis.fetch as ReturnType<typeof vi.fn>
      ).mock.calls.filter(([input]) =>
        String(input).includes("/api/v1/market/series"),
      );
      expect(
        marketRequests.some(([requestUrl]) => {
          const parsedUrl = new URL(String(requestUrl));
          return parsedUrl.searchParams.get("range") === "3M";
        }),
      ).toBe(true);
    });
  });

  it("surfaces all_symbols_failed when the backend responds with provider failure", async () => {
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/api/v1/health")) {
        return jsonResponse(200, { status: "ok" });
      }
      if (url.includes("/api/v1/market/series")) {
        return jsonResponse(503, {
          error: {
            code: "all_symbols_failed",
            message: "No symbols could be served for this request.",
            details: { symbols: ["SPY"] },
          },
          meta: { request_id: "test-request-id" },
          data: null,
        });
      }
      return jsonResponse(404, {
        error: { code: "not_found", message: "Not Found" },
        meta: { request_id: "missing" },
      });
    }) as typeof fetch;

    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Demo Mode" }));
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Demo Mode" }),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /SPY/i }));

    await waitFor(() => {
      expect(
        document.getElementById("demo-market-error-state"),
      ).toHaveTextContent(
        "all_symbols_failed: No symbols could be served for this request.",
      );
    });
  });
});
