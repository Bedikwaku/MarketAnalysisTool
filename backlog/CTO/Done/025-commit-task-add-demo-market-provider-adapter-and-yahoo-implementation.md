---
title: Completed - Add Demo Market Provider Adapter and Yahoo Implementation (025)
date: 2026-04-30
owner: CTO
commit: 1eb515d52657cd9cb3c0ee8a9b17b4bfeda0d82e
---

Summary
-------
Implemented the provider port and Yahoo adapter with retry and payload parsing.

Key files
- `src/backend/app/services/demo_market/contracts.py`
- `src/backend/app/services/demo_market/provider_yahoo.py`
- Tests: `src/backend/tests/test_unit_demo_market_provider.py`
# Commit Task 025: Add Demo Market Provider Adapter and Yahoo Implementation

Status: ToDo

## Goal

Introduce provider abstraction for demo market data and implement Yahoo-backed adapter for daily bars.

## Scope

- Add provider interface for fetching raw market bars by symbol/range/interval.
- Add Yahoo provider implementation for MVP.
- Map provider errors into domain-level provider failures.
- Return raw payload structure suitable for normalization in next task.

## Non-Goals

- No normalization logic in this task.
- No API endpoint integration in this task.

## Acceptance Criteria

- Provider interface supports multi-symbol pull workflow.
- Yahoo implementation handles symbol-by-symbol failures without crashing process.
- Provider-layer tests cover success and provider error mapping.

## Commit Message

`[feat] CTO-025: add demo market provider adapter and yahoo implementation`
