# Commit Task 024: Add Demo Market Contract Schemas and Query Validation

Status: Completed
Owner: CTO
Date Completed: 2026-04-30

Implementation Summary
----------------------
Implemented Pydantic schemas, query parsing, and validation for demo market series requests. Core implementation files:

- `src/backend/app/schemas/demo_market.py` — contains `DemoMarketSeriesQuery`, enums for `field`, `range`, and `interval`, `parse_*` helpers, allowed symbol whitelist, payload schemas, and ApiError-based validation.
- Unit and integration tests exist validating query parameter acceptance/rejection, contract shape, normalization ordering, partial success semantics, and error codes (see existing `tests/integration/test_demo_market_api_contract_regression.py` and related unit tests).

Notes
-----
- Defaults applied: `field=close`, `range=1Y`, `interval=1d`.
- Symbol whitelist enforced via `DEMO_MARKET_ALLOWED_SYMBOLS` in the schema module.
- Validation raises `ApiError` with domain error codes (`invalid_symbol`, `invalid_field`, `invalid_range`, `invalid_interval`), matching acceptance criteria.

Follow-up
---------
- Task 025 may proceed to implement provider adapter using the schema and test fixtures already present.

## Objective

Implement contract schemas and query validation for `/api/v1/market/series` demo mode requests.

## Plan

1. Add demo market schema models for request/response types.
2. Implement query parsing and validation for `mode`, `symbols`, `field`, `range`, and `interval`.
3. Enforce symbol whitelist and defaults.
4. Add unit tests for validation errors and defaulting behavior.

## Acceptance Criteria

- Invalid query values return correct error codes.
- Defaults are applied consistently.
- Schema is reusable across API, service, and tests.

## Dependencies

- None.
