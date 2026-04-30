# Commit Task 027: Add Demo Market Aggregation, Partial Success, and Cache

Status: Completed
Owner: CTO
Date Completed: 2026-04-30

Implementation Summary
----------------------
Aggregation, partial-success semantics, and cache implemented in:

- `src/backend/app/services/demo_market/service.py` — aggregation loop, fallback to `close`, warning emission, partial flagging, and all-symbols-failed error.
- `src/backend/app/services/demo_market/cache.py` — short-lived in-memory cache keyed by `(symbols, field, range, interval)`.

Unit tests exist under `src/backend/tests/test_unit_demo_market_service.py` validating cache behavior, partial success, and stale warnings.

## Objective

Aggregate per-symbol results, apply partial success rules, and introduce short-lived cache.

## Plan

1. Aggregate normalized series in request order.
2. Apply partial success semantics and warning generation.
3. Add cache keyed by `(symbols, field, range, interval)`.
4. Add tests for partial success and cache hits.

## Acceptance Criteria

- Partial success returns warnings with 200 status.
- All-symbols-failed returns correct error code.
- Cache reduces repeated provider calls in tests.

## Dependencies

- Task 026 normalization functions.
