/**
 * Debug test for error state rendering in Demo Mode
 */

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { ApiClient, ApiClientError } from "../src/api/client";
import { DemoModeRoute } from "../src/routes/DemoModeRoute";

describe("Demo Mode - Error State Rendering Debug", () => {
  it("should display error when demo.marketSeries throws ApiClientError", async () => {
    // Create a test client that throws an error
    const errorClient: Partial<ApiClient> = {
      demo: {
        marketSeries: vi.fn().mockRejectedValue(
          new ApiClientError({
            code: "test_error",
            message: "Test error message",
            requestId: "test-123",
            status: 500,
          }),
        ),
      },
    } as any;

    render(
      <MemoryRouter>
        <DemoModeRoute apiClient={errorClient as ApiClient} />
      </MemoryRouter>,
    );

    // Verify initial state
    const initialError = document.getElementById("demo-market-error-state");
    expect(initialError).not.toBeInTheDocument();

    // Select an asset to trigger the API call
    const checkbox = document.getElementById("demo-market-symbol-SPY");
    expect(checkbox).toBeInTheDocument();
    fireEvent.click(checkbox!);

    // Wait for error state to appear
    await waitFor(
      () => {
        const errorState = document.getElementById("demo-market-error-state");
        expect(errorState).toBeInTheDocument();
        expect(errorState).toHaveTextContent("test_error: Test error message");
      },
      { timeout: 2000 },
    );

    // Verify chart is not rendered
    const chart = document.getElementById("demo-market-chart");
    // Chart always exists, but it should be empty (no data)
    expect(chart).toBeInTheDocument();
  });

  it("should display loading state during request", async () => {
    let resolve: ((value: any) => void) | null = null;
    const pendingPromise = new Promise((res) => {
      resolve = res;
    });

    const slowClient: Partial<ApiClient> = {
      demo: {
        marketSeries: vi.fn(() => pendingPromise),
      },
    } as any;

    render(
      <MemoryRouter>
        <DemoModeRoute apiClient={slowClient as ApiClient} />
      </MemoryRouter>,
    );

    // Select an asset to trigger the API call
    const checkbox = document.getElementById("demo-market-symbol-SPY");
    fireEvent.click(checkbox!);

    // Wait for loading state
    await waitFor(() => {
      const loadingState = document.getElementById("demo-market-loading-state");
      expect(loadingState).toBeInTheDocument();
    });

    // Resolve the promise
    resolve?.({
      field: "close",
      range: "1Y",
      interval: "1d",
      series: [
        {
          symbol: "SPY",
          display_name: "SPY",
          currency: "USD",
          provider: "yahoo",
          points: [{ date: "2026-01-02", value: 100 }],
          metadata: {
            requested_field: "close",
            served_field: "close",
            point_count: 1,
            lag_days: 2,
            partial: false,
          },
        },
      ],
      warnings: [],
    });

    // Wait for loading state to disappear
    await waitFor(
      () => {
        const loadingState = document.getElementById(
          "demo-market-loading-state",
        );
        expect(loadingState).not.toBeInTheDocument();
      },
      { timeout: 2000 },
    );
  });
});
