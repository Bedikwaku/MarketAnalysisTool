# Commit Task 027: Add Demo Market Aggregation, Partial Success, and Cache

Status: ToDo

## Goal

Build service orchestration across symbols with field fallback, warning semantics, and short-lived cache.

## Scope

- Add service orchestration for requested symbols in request order.
- Implement field handling and fallback behavior:
  - serve requested field when available
  - fallback to `close` for price-like symbols
  - emit warning when fallback used (`field_unavailable`)
- Implement partial-success behavior:
  - return series plus warnings when at least one symbol succeeds
  - return `all_symbols_failed` only when no symbol can be served
- Add short-lived server-side cache keyed by `(symbols, field, range, interval)`.

## Non-Goals

- No HTTP endpoint/router changes.

## Acceptance Criteria

- Series output order matches requested symbol order.
- Partial and all-failed semantics match Task 023.
- Cache is applied to identical requests and bypassed for key changes.
- Unit tests cover fallback, partial success, all-failed, and cache behavior.

## Commit Message

`[feat] CTO-027: add demo market aggregation partial success and cache`
