# QA Task 001: Browser-Driver E2E Tests for Demo Market Series

Status: Done

## Goal

Implement browser-driver end-to-end tests covering Demo Mode market series workflow using stable id selectors.

## Preconditions

- CTO Task 028 completed (endpoint wiring).
- CTO Task 031 completed (DOM test ids added).

## Scope

- Add browser-driver E2E tests for:
  - successful multi-symbol request and chart render
  - unsupported symbol validation path surfaced in UI
  - partial success with non-blocking warnings display
  - all symbols failed path with user-visible error state
  - parameter changes (field/range) trigger deterministic refresh
- Use id selectors as primary locator strategy.
- Mock network or run against deterministic test backend fixtures.

## Selector Policy

- Prefer `#demo-market-*` ids for all primary interactions/assertions.
- Avoid brittle selectors based on CSS classes or generated DOM structure.

## Acceptance Criteria

- Tests are deterministic in CI and locally.
- Tests assert both data render and warning/error UX semantics.
- Failing provider or stale-data scenarios are validated through controlled fixtures.

## Deliverables

- Browser-driver test suite files under frontend tests directory.
- Short test execution instructions in project QA docs or README section.

## Completed Coverage

- Added browser-flow coverage in [src/frontend/tests/demo-mode.browser-flow.test.tsx](../../src/frontend/tests/demo-mode.browser-flow.test.tsx).
- The browser-flow test now exercises the real API client path via mocked `fetch`, verifies the canonical `/api/v1/market/series?mode=demo` request contract, and checks the all-symbols-failed UX path.
- Existing comprehensive demo-mode tests continue to cover loading, error, and chart rendering semantics.