# Commit Task 015: Implement Validation Jobs and Result Storage

Status: ToDo

## Goal

Implement persisted validation runs for walk-forward and leakage checks so teams can compare and audit validation outcomes over time.

## Code To Write

- Add persistence model and migration for validation runs:
  - src/backend/app/db/models/validation_run.py
  - src/backend/app/alembic/versions/0003_add_validation_runs_table.py
- Add API schemas:
  - src/backend/app/schemas/validation.py
- Add repository and service modules:
  - src/backend/app/repositories/validation_repository.py
  - src/backend/app/services/validation_service.py
- Update route handlers:
  - src/backend/app/api/v1/validation.py
- Add tests:
  - src/backend/tests/test_validation_api.py
  - src/backend/tests/test_unit_validation_service.py
  - src/backend/tests/integration/test_validation_persistence.py
- Update docs:
  - technical documents/backend/model.md
  - technical documents/backend/api.md

## Acceptance Criteria

- POST /api/v1/validation/walk-forward creates and persists a validation record with type walk_forward and status accepted.
- POST /api/v1/validation/leakage-check creates and persists a validation record with type leakage_check and status accepted.
- Stored validation records include strategy_id, request payload summary, created_at, and result placeholder fields.
- Returned response payload includes validation_id that can be used for future retrieval in Sprint 3.
- API contract documentation is updated in technical documents/backend/api.md for any endpoint contract changes in this task.
- No external API approval is required for this internal API work.
- Tests verify deterministic response shape and persisted record creation for both endpoints.
