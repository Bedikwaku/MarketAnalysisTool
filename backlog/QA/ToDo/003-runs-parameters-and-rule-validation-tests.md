# Task: Runs Parameter and Rule Validation Tests

## Owner

QA

## Objective

Define validation tests for `/runs` rule definition and parameter inputs once the payload schema is finalized.

## Scope

- Validate required rule fields (entry/exit) and parameter inputs.
- Validate date range errors and numeric constraint errors.
- Confirm error messaging and accessibility labels match UX requirements.

## Deliverables

- Test matrix for rule validation and parameter validation.
- Regression checklist for error and warning states.

## Acceptance Criteria

- Tests cover blocking validation, non-blocking warnings, and missing required inputs.
- QA checklist aligns with UX copy and accessibility requirements.

## Status

Blocked (awaiting finalized run payload schema)

## QA Audit Note (2026-04-30)

- Partial frontend validation coverage is now in place for currently implemented fields:
  - seed integer validation
  - dataset version required validation
  - required selector validation
  - accessibility labels for key form controls
- Contract-level rule builder and parameter schema validation cannot be finalized until CTO confirms payload contract and rule DSL structure.
- Blocking dependency tracked in CTO backlog task 033.

## Current Coverage Scope / Risk / Test Types

- Coverage scope now:
  - In: current Runs UI field validations and error message assertions.
  - Out: finalized entry/exit rule payload validation matrix (schema not approved).
- Risk level: High (payload/schema mismatch can cause run creation failures or silent validation regressions).
- Test types planned after unblocking:
  - Frontend integration tests for blocking and non-blocking validation paths.
  - Backend API contract tests for request schema and error envelope details.
  - Accessibility assertions for rule errors and field-level announcements.

## Unblocked By

- CTO approval of run payload contract changes.

## Suggested Release Window

- Sprint 2
