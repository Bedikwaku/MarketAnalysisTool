# Commit Task 028: Add Demo Market Series Endpoint and Router Wiring

Status: ToDo

## Goal

Expose the Demo Mode market data service via `GET /api/v1/market/series` with `mode=demo` using the existing response envelope.

## Scope

- Add API module under `app/api/v1/` for endpoint handler.
- Wire endpoint into v1 router.
- Map validation and domain errors to envelope codes:
  - `invalid_symbol`, `invalid_field`, `invalid_range`, `invalid_interval`, `provider_unavailable`, `all_symbols_failed`
- Return success payload with:
  - `field`, `range`, `interval`, `series`, `warnings`

## Non-Goals

- No new provider features.
- No frontend changes.

## Acceptance Criteria

- Endpoint path and method match contract exactly.
- Endpoint enforces `mode=demo` contract.
- Success and error responses follow existing backend envelope.
- API tests verify handler-level status codes and envelope fields.

## Commit Message

`[feat] CTO-028: add demo market series endpoint and router wiring`
