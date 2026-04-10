# Commit Task 007: Add Database Models and Initial Migration

Status: Completed on 2026-04-10

## Goal

Create persistence models and migration baseline for Sprint 1 domain entities.

## Code To Write

- Add ORM models package:
  - `src/backend/app/db/models/project.py`
  - `src/backend/app/db/models/strategy.py`
  - `src/backend/app/db/models/backtest_run.py`
  - `src/backend/app/db/models/idempotency_key.py`
- Add shared model mixins/types:
  - `src/backend/app/db/models/common.py` for ids and timestamps.
- Add migration tooling configuration:
  - `src/backend/app/alembic.ini`
  - `src/backend/app/alembic/env.py`
  - `src/backend/app/alembic/versions/0001_initial_core_tables.py`
- Register all models in `src/backend/app/db/base.py`.
- Add DB dependency packages in `src/backend/pyproject.toml`.

## Acceptance Criteria

- Migration creates core tables with keys and indexes.
- Models map cleanly to schema and can be imported by service layer.
- Local migration up and down works reliably.
