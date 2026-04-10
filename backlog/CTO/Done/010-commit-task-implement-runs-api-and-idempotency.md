# Commit Task 010: Implement Runs API and Idempotency

Status: Completed on 2026-04-10

## Goal

Implement run lifecycle endpoints and enforce idempotent run creation.

## Code To Write

- Add API schemas:
  - `src/backend/app/schemas/run.py`
- Add repository and service modules:
  - `src/backend/app/repositories/run_repository.py`
  - `src/backend/app/services/run_service.py`
  - `src/backend/app/services/idempotency_service.py`
- Add route handlers:
  - `src/backend/app/api/v1/runs.py` for:
    - POST `/api/v1/runs`
    - GET `/api/v1/runs/{run_id}`
    - POST `/api/v1/runs/{run_id}/cancel`
    - GET `/api/v1/runs/{run_id}/tearsheet`
- Implement idempotency key extraction and reuse behavior for POST `/api/v1/runs`.
- Add tests:
  - `src/backend/tests/test_runs_api.py`
  - `src/backend/tests/test_idempotency.py`

## Acceptance Criteria

- Duplicate POST run requests with same idempotency key return the original result safely.
- Cancel endpoint updates run status with valid transition checks.
- Tearsheet endpoint returns documented placeholder payload for initial sprint.
