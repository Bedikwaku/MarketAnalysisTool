# Commit Task 009: Implement Projects and Strategies APIs

Status: Completed on 2026-04-10

## Goal

Implement project and strategy creation/list flows as the first user-facing backend domain APIs.

## Code To Write

- Add API schemas:
  - `src/backend/app/schemas/project.py`
  - `src/backend/app/schemas/strategy.py`
- Add repositories:
  - `src/backend/app/repositories/project_repository.py`
  - `src/backend/app/repositories/strategy_repository.py`
- Add services:
  - `src/backend/app/services/project_service.py`
  - `src/backend/app/services/strategy_service.py`
- Add route handlers:
  - `src/backend/app/api/v1/projects.py` for:
    - POST `/api/v1/projects`
    - GET `/api/v1/projects`
  - `src/backend/app/api/v1/strategies.py` for:
    - POST `/api/v1/projects/{project_id}/strategies`
    - GET `/api/v1/projects/{project_id}/strategies`
- Register routers in `src/backend/app/main.py`.
- Add tests:
  - `src/backend/tests/test_projects_api.py`
  - `src/backend/tests/test_strategies_api.py`

## Acceptance Criteria

- Endpoints persist and return project and strategy records.
- Unknown project_id handling for strategies is validated and returns envelope error shape.
- API docs are updated in `technical documents/backend/api.md`.
