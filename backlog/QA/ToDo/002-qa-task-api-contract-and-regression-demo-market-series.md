# QA Task 002: API Contract and Regression Validation for Demo Market Series

Status: ToDo

## Goal

Validate the backend demo market series contract end-to-end and prevent regressions across partial-success and failure semantics.

## Preconditions

- CTO Tasks 024-030 completed.

## Scope

- Verify endpoint contract on `GET /api/v1/market/series` with `mode=demo`:
  - required and optional query behavior
  - response envelope shape (`data`, `meta.request_id`, `error`)
  - schema fields for `series`, `points`, `metadata`, `warnings`
- Validate status/error semantics:
  - `400`: invalid symbol/field/range/interval
  - `503`: provider unavailable and all-symbols-failed flow
- Validate partial-success behavior:
  - at least one successful symbol returns `200`
  - per-symbol warnings included for failures/fallbacks
- Add regression suite covering deterministic ordering and output stability.

## Acceptance Criteria

- Automated test suite asserts contract-level behavior and status semantics.
- Partial success, all-failed, and invalid-query paths are covered.
- CI execution is deterministic and stable.

## Deliverables

- QA test specs and automated regression tests under backend test directories.
- Short runbook snippet for executing the QA regression suite.
