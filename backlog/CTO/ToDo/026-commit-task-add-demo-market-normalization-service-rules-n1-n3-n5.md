# Commit Task 026: Add Demo Market Normalization Rules N1, N3, N5

Status: Completed
Owner: CTO
Date Completed: 2026-04-30

Implementation Summary
----------------------
Normalization primitives implemented in `src/backend/app/services/demo_market/normalize.py`:

- `normalize_points_from_bars` — collapses daily bars to deterministic daily points, filters non-numeric values.
- `calculate_lag_days`, `build_series_metadata`, and `build_stale_data_warning` — compute lag/stale warnings and metadata.

Unit tests for normalization are present under `src/backend/tests/test_unit_demo_market_normalize.py`.

## Objective

Implement normalization rules for date axis, invalid values, and lag computation.

## Plan

1. Implement ISO date conversion and ascending sort (N1).
2. Filter null and non-numeric values (N3).
3. Compute `lag_days` and emit stale warnings (N5).
4. Add unit tests for each normalization rule.

## Acceptance Criteria

- Normalization functions are pure and deterministic.
- Unit tests cover edge cases.
- Output aligns with contract expectations.

## Dependencies

- Task 025 provider payload format.
