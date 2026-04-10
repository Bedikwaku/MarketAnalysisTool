# Commit Task 012: Add Test Infrastructure and CI Quality Gates

Status: Completed on 2026-04-10

## Goal

Enforce baseline quality and determinism checks for new backend implementation code.

## Code To Write

- Add reusable pytest fixtures:
  - `src/backend/tests/conftest.py` for app client, db session overrides, and fixture seeding.
- Add integration test configuration:
  - `src/backend/tests/integration/__init__.py`
  - `src/backend/tests/integration/test_api_smoke.py`
- Add lint/type/test tooling config in `src/backend/pyproject.toml`.
- Add CI workflow:
  - `.github/workflows/backend-ci.yml`
  - Steps: install, lint, type-check, unit tests, integration tests.

## Acceptance Criteria

- CI runs backend checks on every pull request.
- Critical route tests and model tests run in automated pipeline.
- Failing quality gates block merges.
