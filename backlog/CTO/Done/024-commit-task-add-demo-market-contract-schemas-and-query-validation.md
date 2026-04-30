---
title: Completed - Add Demo Market Contract Schemas and Query Validation (024)
date: 2026-04-30
owner: CTO
commit: 1300334902748c695835952eea1cee10e86123d1
---

Summary
-------
Implemented Pydantic schemas and query parsing/validation for `GET /api/v1/market/series` demo mode.

Key files
- `src/backend/app/schemas/demo_market.py`
- Tests: `src/backend/tests/test_unit_demo_market_contract.py`
# Commit Task 024: Add Demo Market Contract Schemas and Query Validation

Status: ToDo

## Goal

Create request/response contract models and query validation primitives for Demo Mode market series requests.

## Scope

- Add validated query model for:
  - `mode` required and fixed to `demo`
  - `symbols` required, comma-separated
  - `field` in `open|close|volume` with default `close`
  - `range` in `1M|3M|6M|1Y|3Y|5Y|ALL` with default `1Y`
  - `interval` only `1d` with default `1d`
- Add curated symbol whitelist exactly:
  - `GC=F`, `^TNX`, `SPY`, `BZ=F`, `CL=F`, `^FCHI`, `EURUSD=X`, `BTC-USD`
- Add response contract models for:
  - point, series metadata, series item, warning item, payload container
- Add explicit domain error-code constants:
  - `invalid_symbol`, `invalid_field`, `invalid_range`, `invalid_interval`, `provider_unavailable`, `all_symbols_failed`

## Non-Goals

- No provider fetch logic.
- No endpoint wiring.

## Acceptance Criteria

- Invalid symbols are rejected with structured details support.
- Default values are applied when optional query params are omitted.
- Invalid query values map to explicit `400` contract errors.
- Provider unavailability contract code maps to `503` semantics.
- Contract models match Task 023 response shape.
- Unit tests cover validation and defaults.

## Commit Message

`[feat] CTO-024: add demo market contract schemas and validation`
