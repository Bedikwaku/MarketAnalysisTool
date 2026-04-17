# Commit Task 030: Update Demo Market API and Model Docs

Status: ToDo

## Goal

Synchronize backend implementation with API/model documentation for demo market series contract.

## Scope

- Update backend API docs with endpoint contract:
  - path, params, defaults, allowed symbols, success shape, error codes
- Update backend model docs with:
  - series item schema
  - warnings schema
  - metadata fields (`requested_field`, `served_field`, `point_count`, `lag_days`, `partial`)
  - partial success semantics
- Ensure documentation reflects normalization and fallback rules implemented in Tasks 024-029.

## Non-Goals

- No code changes beyond docs.

## Acceptance Criteria

- Docs are consistent with deployed contract and tests.
- Example payloads include warnings and partial-success behavior.

## Commit Message

`[doc] CTO-030: document demo market api and model contract`
