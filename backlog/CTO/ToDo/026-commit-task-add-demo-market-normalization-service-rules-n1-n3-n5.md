# Commit Task 026: Add Demo Market Normalization Rules N1, N3, N5

Status: Not Started
Owner: CTO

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
