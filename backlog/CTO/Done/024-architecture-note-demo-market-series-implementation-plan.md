# Architecture Note: Demo Market Series (Tasks 024-031)

Status: Completed
Date: 2026-04-18
Date Completed: 2026-04-30
Owner: CTO

## Objective

Define a low-risk implementation blueprint for Demo Mode market series delivery, including backend contracts, provider abstraction, normalization pipeline, endpoint wiring, frontend testability hooks, and QA browser-driver coverage.

Contract baseline decision:

- Use unified endpoint `GET /api/v1/market/series` with required query parameter `mode=demo`.

## Architectural Direction

1. Use a ports-and-adapters design for market data providers.
2. Keep normalization as pure functions for determinism and unit test depth.
3. Keep API handlers thin and map domain failures via existing envelope + ApiError flow.
4. Introduce short-lived in-memory cache at service layer only.
5. Add stable DOM id selectors on Demo Mode route to support browser-driver automation.

## Proposed Backend Module Layout

- app/api/v1/market_series.py
- app/schemas/demo_market.py
- app/services/demo_market/**init**.py
- app/services/demo_market/contracts.py
- app/services/demo_market/provider_yahoo.py
- app/services/demo_market/normalize.py
- app/services/demo_market/cache.py
- app/services/demo_market/service.py

## Proposed Backend Test Layout

- tests/test_demo_market_api.py
- tests/test_unit_demo_market_normalize.py
- tests/test_unit_demo_market_service.py
- tests/integration/test_demo_market_contract_snapshot.py

## Proposed Frontend + QA Layout

- src/routes/DemoModeRoute.tsx (stable id attributes)
- tests/e2e/demo-market-series.e2e.spec.ts (browser-driver)
- docs update in frontend README for run instructions

## Service Boundary Definitions

### Provider Port

Input:

- symbol
- range
- interval

Output:

- provider bars with daily timestamps and candidate fields (open/close/volume)
- provider metadata such as currency/provider label when available

### Normalization Functions

Responsibilities:

- ISO date conversion to YYYY-MM-DD
- daily-only filtering
- ascending date sorting
- null/non-numeric value removal
- lag_days computation
- stale_data warning production when lag_days > 31

### Aggregation Service

Responsibilities:

- preserve requested symbol order in output
- choose requested field when available
- fallback to close for price-like instruments
- emit field_unavailable warning on fallback
- partial success semantics and all_symbols_failed semantics
- cache get/set by key (symbols, field, range, interval)

## Error Code Ownership

Centralize demo market domain error codes in one module used by API + service + tests:

- invalid_symbol
- invalid_field
- invalid_range
- invalid_interval
- provider_unavailable
- all_symbols_failed

## Task Sequencing Plan

1. Task 024: Contract schemas, query parsing, whitelist validation, defaults.
2. Task 025: Provider interface and Yahoo adapter.
3. Task 026: Normalization primitives and lag/stale logic.
4. Task 027: Aggregation, fallback, partial success, cache.
5. Task 028: API endpoint and router wiring for `/api/v1/market/series?mode=demo`.
6. Task 029: API/service/integration contract tests.
7. Task 030: Backend docs synchronization.
8. Task 031: Demo Mode DOM ids for robust browser-driver selectors.

## Risk Controls

- Contract drift: contract snapshot test and shared constants.
- Provider variance: fixture-driven provider mocks for deterministic tests.
- Selector fragility: id-based selectors only for browser-driver tests.
- Regression risk: preserve existing envelope semantics and request_id behavior.

## Status Semantics

- Return `400` for invalid query contract values (`mode`, symbols, field, range, interval).
- Return `503` for provider-level unavailability.

## Exit Criteria

- Endpoint contract stable and documented.
- Tests cover validation, normalization, partial failures, and stale warnings.
- QA browser-driver suite validates key Demo Mode user flows against stable ids.

## Plan

1. Implement schema and validation for query parameters and symbol whitelist.
2. Build provider adapter with deterministic fixtures for tests.
3. Implement normalization primitives as pure functions with unit tests.
4. Implement aggregation service with partial success behavior and caching.
5. Wire API endpoint and validate envelope consistency.
6. Add integration contract snapshot test.
7. Update backend API and model docs once tests are green.

## Assistance Needed

- QA: create and maintain browser-driver test for demo market series flow using stable DOM ids.
