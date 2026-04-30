---
title: Completed - Update Demo Market API and Model Docs (030)
date: 2026-04-30
owner: CTO
commit: 38981e8bd15e3fa9b14d9938127d787c708f3e48
---

Summary
-------
Backend API and model documentation updated to reflect the implemented demo market contract and response examples.

Key files
- `technical documents/backend/api.md`
- `technical documents/backend/model.md`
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
