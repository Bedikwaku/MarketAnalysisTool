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
