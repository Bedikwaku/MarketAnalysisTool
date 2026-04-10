# API

## Selected Stack

Backend

- Language: Python 3.12
- Framework: FastAPI
- Reason: Fast to build, strong validation, good fit for quant and data pipelines.

Frontend

- Language: TypeScript
- Framework: Next.js (React)
- Reason: Web app first, fast UI iteration, server-side and client-side support in one framework.

Supporting services

- Database: PostgreSQL
- Cache and queue: Redis
- Async jobs: Celery

## API Design Rules

- Versioned base path: /api/v1
- JSON only for request and response payloads
- All timestamps in UTC, ISO 8601 format
- Idempotency key required for run and deploy endpoints
- Cursor pagination for list endpoints

## MVP Endpoints

Projects

- POST /api/v1/projects
- GET /api/v1/projects

Strategies

- POST /api/v1/projects/{project_id}/strategies
- GET /api/v1/projects/{project_id}/strategies

Datasets

- POST /api/v1/datasets/ingestions
- GET /api/v1/datasets
- GET /api/v1/datasets/{dataset_id}

Backtests

- POST /api/v1/runs
- GET /api/v1/runs/{run_id}
- POST /api/v1/runs/{run_id}/cancel
- GET /api/v1/runs/{run_id}/tearsheet

Validation

- POST /api/v1/validation/walk-forward
- POST /api/v1/validation/leakage-check

Paper trading

- POST /api/v1/paper/accounts
- POST /api/v1/paper/deployments
- GET /api/v1/paper/deployments/{deployment_id}/drift

## Minimal Success and Error Shapes

Success

- data: object
- meta: object
- error: null

Error

- data: null
- meta: includes request_id
- error: code, message, details
