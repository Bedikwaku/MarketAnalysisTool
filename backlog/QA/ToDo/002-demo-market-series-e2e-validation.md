# Task: Demo Market Series E2E Validation

## Owner

QA

## Objective

Validate Demo Mode market series flow end-to-end using browser-driver tests once `/api/v1/market/series` is live.

## Scope

- Create browser-driver tests for Demo Mode chart rendering with multiple symbols.
- Validate loading, partial success warnings, and stale data warning states.
- Verify stable DOM ids on Demo Mode route for selectors.

## Deliverables

- E2E test cases for main Demo Mode flow.
- Evidence that warning states render without blocking chart.

## Acceptance Criteria

- Tests cover: multi-symbol success, partial success with warnings, all-symbols-failed error handling.
- Stable selectors are used (no brittle CSS selectors).
- Tests pass consistently in CI.

## Suggested Release Window

- Sprint 2
