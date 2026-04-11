# Commit Task 018: Expand Sprint 2 Test Coverage and CI Gates

Status: ToDo

## Goal

Harden Sprint 2 reliability by extending integration coverage and enforcing stricter CI quality gates on new stateful backend workflows and initial frontend UX delivery.

## Code To Write

- Add integration suites:
  - src/backend/tests/integration/test_dataset_validation_paper_flow.py
  - src/backend/tests/integration/test_error_contract_regressions.py
- Add frontend test setup and baseline checks:
  - src/frontend package test command and minimum component/api integration coverage
- Add deterministic fixtures and helpers:
  - update src/backend/tests/conftest.py
- Update CI workflow and tooling:
  - update .github/workflows/backend-ci.yml
  - update src/backend/pyproject.toml as needed for test markers or stricter checks
- Update docs:
  - docs/system-validation-test-plan.md

## Acceptance Criteria

- CI executes unit and integration tests that cover datasets, validation, and paper persistence paths.
- Error envelope and request_id behavior remain consistent for newly expanded routes.
- Determinism-sensitive tests pass for replay metadata and drift baseline endpoints.
- Frontend lint and test checks run in CI for Sprint 2 web app tasks.
- No merge to main is possible when Sprint 2 critical-path tests fail.
