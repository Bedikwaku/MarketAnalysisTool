---
title: Completed - Add Demo Market Series Endpoint and Router Wiring (028)
date: 2026-04-30
owner: CTO
commit: c3673962cf6691557890da9eeef24781abb48e7f
---

Summary
-------
API route implemented for `GET /api/v1/market/series` with `mode=demo` validation, parameter parsing, and service wiring.

Key files
- `src/backend/app/api/v1/market_series.py`
- Tests: `src/backend/tests/integration/test_demo_market_api_contract_regression.py`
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
