# Commit Task 016: Implement Paper Bridge Persistence and Drift Baseline

Status: ToDo

## Goal

Persist paper accounts and deployments, and compute a first deterministic drift baseline so paper-only workflow quality can be monitored.

## Code To Write

- Add persistence models and migrations for paper domain:
  - src/backend/app/db/models/paper_account.py
  - src/backend/app/db/models/paper_deployment.py
  - src/backend/app/alembic/versions/0004_add_paper_tables.py
- Add API schemas:
  - src/backend/app/schemas/paper.py
- Add repository and service modules:
  - src/backend/app/repositories/paper_repository.py
  - src/backend/app/services/paper_service.py
- Update route handlers:
  - src/backend/app/api/v1/paper.py
- Add tests:
  - src/backend/tests/test_paper_api.py
  - src/backend/tests/test_unit_paper_service.py
  - src/backend/tests/integration/test_paper_persistence.py
- Update docs:
  - technical documents/backend/model.md
  - technical documents/backend/api.md

## Acceptance Criteria

- POST /api/v1/paper/accounts persists account records and returns stable account_id values.
- POST /api/v1/paper/deployments persists deployment records and enforces Idempotency-Key behavior consistently.
- GET /api/v1/paper/deployments/{deployment_id}/drift returns deterministic baseline drift values derived from stored deployment state.
- Unknown deployment_id returns documented 404 error envelope with deployment_not_found code.
- API contract documentation is updated in technical documents/backend/api.md for any endpoint contract changes in this task.
- No external API approval is required for this internal API work.
- Tests verify idempotency handling, persistence, and drift response determinism.
