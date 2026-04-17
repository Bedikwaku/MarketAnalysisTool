# Commit Task 029: Add Demo Market Service and API Tests

Status: ToDo

## Goal

Add comprehensive tests for validation, normalization, fallback, partial-failure behavior, and response contract shape.

## Scope

- API tests:
  - valid multi-symbol request normalized envelope
  - invalid symbol -> `invalid_symbol`
  - invalid field/range/interval
  - partial success with warnings
  - all symbols failed -> `all_symbols_failed`
- Service tests:
  - date sorting and null filtering
  - field fallback per symbol
  - lag calculation and stale warning
- Integration contract snapshot test aligned with frontend expected payload shape.

## Non-Goals

- No endpoint contract changes.

## Acceptance Criteria

- Test matrix covers all rules listed in Task 023.
- Backend test gate passes with required coverage threshold.

## Commit Message

`[test] CTO-029: add demo market api and service test coverage`
