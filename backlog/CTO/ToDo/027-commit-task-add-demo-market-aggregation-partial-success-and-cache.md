# Commit Task 027: Add Demo Market Aggregation, Partial Success, and Cache

Status: Not Started
Owner: CTO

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
