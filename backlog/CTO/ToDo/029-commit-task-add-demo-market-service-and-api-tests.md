# Commit Task 029: Add Demo Market Service and API Tests

Status: Completed
Owner: CTO
Date Completed: 2026-04-30

Implementation Summary
----------------------
Unit and integration tests implemented for the demo market service and API. Key test files:

- `src/backend/tests/test_unit_demo_market_normalize.py`
- `src/backend/tests/test_unit_demo_market_provider.py`
- `src/backend/tests/test_unit_demo_market_service.py`
- `src/backend/tests/integration/test_demo_market_contract_snapshot.py`
- `src/backend/tests/integration/test_demo_market_api_contract_regression.py`

These tests validate normalization, provider behavior, aggregation/partial-success, cache, endpoint wiring, and contract snapshot shape.

## Objective

Add unit and integration tests for demo market service and API contracts.

## Plan

1. Add service unit tests for normalization and aggregation.
2. Add API tests for validation and error codes.
3. Add contract snapshot test for frontend alignment.

## Acceptance Criteria

- Tests pass for success and failure paths.
- Contract snapshot matches expected response.

## Dependencies

- Tasks 026-028 completed.
