# Commit Task 032: Fix Demo Market Yahoo All-Symbols Failure Recovery

Status: ToDo

## Goal

Make Demo Mode resilient when Yahoo Finance requests fail for every selected symbol by adding retry and timeout handling, and by surfacing a stable failure mode instead of an abrupt outage.

## Scope

- Add retry/backoff for transient Yahoo Finance failures:
  - rate limiting
  - timeouts
  - short-lived upstream outages
- Review and tune request timeout for demo market fetches.
- Preserve the existing `all_symbols_failed` contract when every symbol still fails after retries.
- Improve logging so provider failure type is observable in backend logs.

## Non-Goals

- No frontend UX changes.
- No provider swap or data-source migration.

## Acceptance Criteria

- Transient Yahoo failures are retried before surfacing an error.
- The backend still returns `all_symbols_failed` when no symbols can be served.
- Tests cover retry behavior and timeout/rate-limit scenarios.
- Logging identifies the upstream failure category.

## Commit Message

`[fix] CTO-032: harden demo market yahoo failure recovery`
