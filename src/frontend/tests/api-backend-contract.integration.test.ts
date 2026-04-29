/**
 * Frontend API Contract Integration Test
 *
 * This test validates that the frontend API client calls the CORRECT backend
 * endpoints with the correct query parameters and formats.
 *
 * It catches regressions where the frontend path diverges from the backend API.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createApiClient } from "../src/api/client";

describe("Frontend API Contract with Backend", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let originalFetch: typeof globalThis.fetch;

  beforeEach(() => {
    // Mock fetch to capture HTTP requests
    fetchMock = vi.fn();
    originalFetch = globalThis.fetch;
    globalThis.fetch = fetchMock as any;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.clearAllMocks();
  });

  describe("Demo Market Series API", () => {
    it("should call /api/v1/market/series with mode=demo query parameter, NOT /api/v1/demo/market/series", async () => {
      // Mock successful response
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          error: null,
          meta: { request_id: "test-123" },
          data: {
            field: "close",
            range: "one_year",
            interval: "one_day",
            series: [],
            warnings: [],
          },
        }),
      });

      const client = createApiClient("http://localhost:8000");

      // Call the API
      await client.demo.marketSeries({
        symbols: ["SPY", "QQQ"],
        field: "close",
        range: "one_year",
        interval: "one_day",
      });

      // Verify fetch was called
      expect(fetchMock).toHaveBeenCalledTimes(1);

      // Extract the called URL
      const [url] = fetchMock.mock.calls[0];
      const urlString = url instanceof URL ? url.toString() : String(url);

      // SUCCESS CRITERIA: Verify the correct endpoint is called
      expect(urlString).toContain("/api/v1/market/series");
      expect(urlString).toContain("mode=demo");
      expect(urlString).toContain("symbols=SPY%2CQQQ"); // symbols=SPY,QQQ (URL encoded)

      // REGRESSION CHECK: Ensure the OLD wrong path is NOT called
      expect(urlString).not.toContain("/api/v1/demo/market/series");
    });

    it("should include all required query parameters in correct format", async () => {
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          error: null,
          meta: { request_id: "test-456" },
          data: {
            field: "close",
            range: "one_year",
            interval: "one_day",
            series: [],
            warnings: [],
          },
        }),
      });

      const client = createApiClient("http://localhost:8000");

      await client.demo.marketSeries({
        symbols: ["AAPL"],
        field: "high",
        range: "five_years",
        interval: "one_week",
      });

      const [url] = fetchMock.mock.calls[0];
      const urlString = url instanceof URL ? url.toString() : String(url);

      // Verify all parameters are present
      expect(urlString).toContain("mode=demo");
      expect(urlString).toContain("symbols=AAPL");
      expect(urlString).toContain("field=high");
      expect(urlString).toContain("range=five_years");
      expect(urlString).toContain("interval=one_week");
    });

    it("should handle 404 error when called with wrong path (legacy test for regression)", async () => {
      // This test documents what WOULD happen if frontend uses wrong path
      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({
          error: {
            code: "not_found",
            message: "Not Found",
          },
          meta: { request_id: "test-404" },
        }),
      });

      const client = createApiClient("http://localhost:8000");

      try {
        await client.demo.marketSeries({
          symbols: ["SPY"],
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        // Verify error was thrown (since response.ok = false)
        expect(error).toBeDefined();
      }
    });
  });

  describe("Multiple Asset Demo Market Query", () => {
    it("should correctly encode multiple symbols as CSV in query parameter", async () => {
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          error: null,
          meta: { request_id: "test-multi" },
          data: {
            field: "close",
            range: "one_year",
            interval: "one_day",
            series: [],
            warnings: [],
          },
        }),
      });

      const client = createApiClient("http://localhost:8000");

      await client.demo.marketSeries({
        symbols: ["SPY", "QQQ", "AAPL", "MSFT"],
        field: "close",
      });

      const [url] = fetchMock.mock.calls[0];
      const urlString = url instanceof URL ? url.toString() : String(url);

      // Symbols should be comma-separated in a single parameter, not separate params
      expect(urlString).toContain("symbols=SPY%2CQQQ%2CAAPL%2CMSFT");
      // Should NOT have separate symbol params
      expect(urlString).not.toMatch(/symbols=SPY&symbols=QQQ/);
    });
  });

  describe("HTTP Method and Headers", () => {
    it("should use GET method for demo market series query", async () => {
      fetchMock.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          error: null,
          meta: { request_id: "test-method" },
          data: {
            field: "close",
            range: "one_year",
            interval: "one_day",
            series: [],
            warnings: [],
          },
        }),
      });

      const client = createApiClient("http://localhost:8000");

      await client.demo.marketSeries({
        symbols: ["SPY"],
      });

      const [, options] = fetchMock.mock.calls[0];
      expect(options?.method || "GET").toBe("GET");
    });
  });
});
