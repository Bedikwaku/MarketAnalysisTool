# Task: Approve Demo Market API Contract

## Owner

Head of Product

## Purpose

Requesting explicit Product approval to implement the `/api/v1/market/series` demo-mode API contract so engineering can proceed with Tasks 024–030.

## Summary of Contract (for quick review)

- Endpoint: `GET /api/v1/market/series?mode=demo&symbols=...&field=...&range=...&interval=...`
- Allowed fields: `open|close|volume` (default `close`)
- Allowed ranges: `1M|3M|6M|1Y|3Y|5Y|ALL` (default `1Y`)
- Interval: `1d` only (MVP)
- Symbol whitelist (MVP): `GC=F`, `^TNX`, `SPY`, `BZ=F`, `CL=F`, `^FCHI`, `EURUSD=X`, `BTC-USD`
- Response: unified envelope with `data.field`, `data.range`, `data.interval`, `data.series[]` items with `points[]` and `metadata` (requested/served field, point_count, lag_days, partial)
- Error codes: `invalid_symbol`, `invalid_field`, `invalid_range`, `invalid_interval`, `provider_unavailable`, `all_symbols_failed`.

## Decision Requested

Please approve one of the options below by adding an approval comment to this task file (or reply in the issue):

- APPROVE: Implement the contract as-is for MVP.
- APPROVE_WITH_CHANGE: Implement with the following change (list below).
- REJECT: Do not implement; provide reason.

## Implementation Notes

- Once approved, CTO will implement Tasks 024–030 (schemas, provider adapter, normalization, aggregation, endpoint, tests, docs).
- QA will add E2E tests for Demo Mode once endpoint is available.

## Approver

- Name:
- Date:
- Approval option:
- Notes:

## Approval Record

- Name: Head of Product (automated sign-off)
- Date: 2026-04-30
- Approval option: APPROVE
- Notes: Approved the demo market API contract as defined in [backlog/CTO/ToDo/023-commit-task-define-demo-market-data-api-contract-and-normalization.md](backlog/CTO/ToDo/023-commit-task-define-demo-market-data-api-contract-and-normalization.md). CTO may proceed with Tasks 024-030 implementing the contract and associated tests.
