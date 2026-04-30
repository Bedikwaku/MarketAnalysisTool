---
title: Completed - Add Demo Market Normalization Rules N1,N3,N5 (026)
date: 2026-04-30
owner: CTO
commit: b7bcee0f81987c9cd9601a1fec95de47fbd8bbe4
---

Summary
-------
Normalization primitives implemented: daily collapse, numeric filtering, lag/stale computations, and metadata builders.

Key files
- `src/backend/app/services/demo_market/normalize.py`
- Tests: `src/backend/tests/test_unit_demo_market_normalize.py`
# Commit Task 026: Add Demo Market Normalization Service (Rules N1, N3, N5)

Status: ToDo

## Goal

Implement deterministic normalization primitives for dates, numeric filtering, and lag metadata.

## Scope

- Add normalization functions to:
  - keep daily bars only
  - format dates as `YYYY-MM-DD`
  - sort points ascending by date
  - drop null/non-numeric values
- Add metadata generation:
  - `point_count`
  - `lag_days` as calendar-day delta from latest point to request date
- Add stale warning generation when `lag_days > 31` (`stale_data`).

## Non-Goals

- No field fallback behavior yet.
- No partial/all-failed orchestration yet.

## Acceptance Criteria

- Normalizer output is deterministic for same input payload.
- Invalid numeric rows are dropped without raising global failure.
- `lag_days` and stale warning logic are covered by unit tests.

## Commit Message

`[feat] CTO-026: add demo market normalization primitives and lag warnings`
