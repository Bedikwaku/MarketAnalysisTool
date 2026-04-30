---
title: Completed - Add Demo Market Service and API Tests (029)
date: 2026-04-30
owner: CTO
commit: 0c6eff971a65f0cf9b277101e051bba852684da0
---

Summary
-------
Unit and integration tests added covering provider, normalization, aggregation, cache, partial-success semantics, and contract snapshot shape.

Key files
- `src/backend/tests/test_unit_demo_market_normalize.py`
- `src/backend/tests/test_unit_demo_market_provider.py`
- `src/backend/tests/test_unit_demo_market_service.py`
- `src/backend/tests/integration/test_demo_market_contract_snapshot.py`
- `src/backend/tests/integration/test_demo_market_api_contract_regression.py`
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
