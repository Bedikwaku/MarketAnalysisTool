# Commit Task 014: Persist Datasets and Ingestion Lifecycle

Status: ToDo

## Goal

Replace process-lifetime dataset stubs with persistent ingestion and dataset records to support repeatable research inputs.

## Code To Write

- Add persistence models and migration for dataset domain:
  - src/backend/app/db/models/dataset.py
  - src/backend/app/db/models/dataset_ingestion.py
  - src/backend/app/alembic/versions/0002_add_dataset_tables.py
- Add API schemas:
  - src/backend/app/schemas/dataset.py
- Add repository and service modules:
  - src/backend/app/repositories/dataset_repository.py
  - src/backend/app/services/dataset_service.py
- Update route handlers:
  - src/backend/app/api/v1/datasets.py
- Add tests:
  - src/backend/tests/test_datasets_api.py
  - src/backend/tests/test_unit_dataset_service.py
  - src/backend/tests/integration/test_datasets_persistence.py
- Update docs:
  - technical documents/backend/model.md
  - technical documents/backend/api.md

## Acceptance Criteria

- POST /api/v1/datasets/ingestions persists a new ingestion record with status queued and returns a stable ingestion_id.
- GET /api/v1/datasets and GET /api/v1/datasets/{dataset_id} read from persisted storage and survive process restart.
- Unknown dataset_id returns documented 404 error envelope with dataset_not_found code.
- Dataset records include provider, asset_class, created_at, and version identifier fields.
- API contract documentation is updated in technical documents/backend/api.md for any endpoint contract changes in this task.
- No external API approval is required for this internal API work.
- Tests verify both successful persistence and not found behavior.
