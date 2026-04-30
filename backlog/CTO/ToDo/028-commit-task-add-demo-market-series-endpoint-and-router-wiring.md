# Commit Task 028: Add Demo Market Series Endpoint and Router Wiring

Status: Completed
Owner: CTO
Date Completed: 2026-04-30

Implementation Summary
----------------------
API route and wiring implemented in `src/backend/app/api/v1/market_series.py`:

- Validates `mode=demo`, parses `symbols`, `field`, `range`, `interval` via `parse_*` helpers.
- Builds `DemoMarketSeriesService` with `YahooDemoMarketProvider` and returns `success_envelope` with payload.

Integration and contract tests referencing the route are present under `src/backend/tests/`.

## Objective

Wire the API endpoint for `/api/v1/market/series` and connect it to the service layer.

## Plan

1. Add API route handler with query validation.
2. Connect handler to aggregation service.
3. Map domain errors to API envelope errors.
4. Add integration test for handler response.

## Acceptance Criteria

- Endpoint responds with correct envelope shape.
- Errors map to defined status codes.
- Integration test validates response contract.

## Dependencies

- Task 024 validation, Task 027 aggregation.
