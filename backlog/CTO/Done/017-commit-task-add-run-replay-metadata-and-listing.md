# Commit Task 017: Add Run Replay Metadata and Listing

Status: ToDo

## Goal

Add immutable run replay metadata to support deterministic reruns and expose run listing for web app workflow needs.

## Code To Write

- Extend persistence model and migration:
  - update src/backend/app/db/models/backtest_run.py
  - src/backend/app/alembic/versions/0005_add_run_replay_metadata.py
- Update API schemas:
  - src/backend/app/schemas/run.py
- Update repository and service modules:
  - src/backend/app/repositories/run_repository.py
  - src/backend/app/services/run_service.py
- Update route handlers:
  - src/backend/app/api/v1/runs.py
  - add GET /api/v1/runs endpoint with project_id and strategy_id filters
- Add tests:
  - src/backend/tests/test_runs_api.py
  - src/backend/tests/test_unit_run_service.py
  - src/backend/tests/integration/test_run_replay_metadata.py
- Update docs:
  - technical documents/backend/model.md
  - technical documents/backend/api.md

## Acceptance Criteria

- New run creation stores immutable metadata: dataset_version, config_hash, and seed.
- GET /api/v1/runs returns runs ordered by newest first with optional project_id and strategy_id filters.
- Replay metadata fields are present in run detail responses and remain unchanged after status updates.
- Existing run cancel and tearsheet behavior remains backward-compatible.
- technical documents/backend/api.md and technical documents/backend/model.md are updated in the same change set for the new list endpoint and replay fields.
- If any route in this task is designated as an external API contract, implementation waits for explicit user approval; internal API work proceeds without an approval gate.
- Tests verify metadata immutability and list endpoint filter correctness.
