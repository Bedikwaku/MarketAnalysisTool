# Commit Task 024: Add Demo Market Contract Schemas and Query Validation

Status: Not Started
Owner: CTO

## Objective

Implement contract schemas and query validation for `/api/v1/market/series` demo mode requests.

## Plan

1. Add demo market schema models for request/response types.
2. Implement query parsing and validation for `mode`, `symbols`, `field`, `range`, and `interval`.
3. Enforce symbol whitelist and defaults.
4. Add unit tests for validation errors and defaulting behavior.

## Acceptance Criteria

- Invalid query values return correct error codes.
- Defaults are applied consistently.
- Schema is reusable across API, service, and tests.

## Dependencies

- None.
