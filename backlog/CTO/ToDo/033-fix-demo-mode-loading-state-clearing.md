# Commit Task 033: Fix Demo Mode Loading State Clearing

Status: ToDo

## Goal

Ensure the Demo Mode loading indicator is cleared once the series request resolves or fails so the UI does not remain in a perpetual loading state.

## Scope

- Review the async state transition in DemoModeRoute.
- Ensure loading state is removed on both success and failure paths.
- Verify stale in-flight requests do not leave loading artifacts behind.
- Add or update tests covering the loading indicator lifecycle.

## Non-Goals

- No endpoint contract changes.
- No chart redesign.

## Acceptance Criteria

- `#demo-market-loading-state` disappears after the request settles.
- Success and failure flows both clear the loading UI.
- Tests cover the loading lifecycle deterministically.

## Commit Message

`[fix] CTO-033: clear demo mode loading state after request settles`
