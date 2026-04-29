# Commit Task 034: Align Demo Market Series Contract With Backend

Status: ToDo

## Goal

Keep the frontend demo market series client aligned with the canonical backend contract so the app requests the correct endpoint and the contract tests stay accurate.

## Scope

- Confirm the frontend uses `GET /api/v1/market/series` with `mode=demo`.
- Update any contract or regression tests that still assert the legacy `/api/v1/demo/market/series` path.
- Verify request-building logic includes the expected query parameters.

## Non-Goals

- No backend route alias unless explicitly needed for compatibility.
- No broader API refactor.

## Acceptance Criteria

- Frontend requests match the backend contract exactly.
- Legacy-path tests are updated or removed where appropriate.
- Contract tests pass against the canonical path.

## Commit Message

`[fix] CTO-034: align demo market series client contract`
