# Backend Internal API Documentation

## Scope

This document describes APIs currently implemented in backend code and available at runtime in Sprint 1.

## Source of Truth

- Application setup: `src/backend/app/main.py`
- API routes: `src/backend/app/api/v1/*.py`
- Behavior verification: `src/backend/tests/*.py`

## Runtime API Composition

- FastAPI app title: `MarketAnalysisTool Backend`
- FastAPI app version: `0.1.0`
- Router prefix registered in app: `/api/v1`
- Routers: `health`, `projects`, `strategies`, `runs`, `datasets`, `validation`, `paper`

## API Conventions (Current State)

- Protocol: HTTP/JSON
- Base path for version 1 routes: `/api/v1`
- Route classification policy:
  - Internal API changes do not require approval gate before implementation.
  - External API contract changes require explicit user approval before implementation.
- Authentication: not implemented in Sprint 1
- Success envelope for implemented domain routes:

```json
{
  "data": {},
  "meta": { "request_id": "..." },
  "error": null
}
```

- Error envelope:

```json
{
  "data": null,
  "meta": { "request_id": "..." },
  "error": {
    "code": "...",
    "message": "...",
    "details": {}
  }
}
```

- Request ID middleware:
  - Accepts inbound `X-Request-ID` if provided.
  - Returns `X-Request-ID` response header for all requests.
- Access logging middleware:
  - Emits one `app.access` info log entry per completed request.
  - Includes method, path, status, duration, and request ID for correlation with frontend logs.
- CORS policy:
  - Configured through `CORS_ALLOW_ORIGINS` environment variable (comma-separated list).
  - Also configured through `CORS_ALLOW_ORIGIN_REGEX` (single regex).
  - Default allowed origins are local frontend dev and preview hosts:
    - `http://localhost:5173`
    - `http://127.0.0.1:5173`
    - `http://localhost:4173`
    - `http://127.0.0.1:4173`
  - Default regex allows localhost and 127.0.0.1 on any port (for dynamic Vite ports such as 5174).
  - Supports credentialed browser requests and standard preflight behavior.
- Idempotency key enforcement:
  - Required for `POST /api/v1/runs`
  - Required for `POST /api/v1/paper/deployments`
- Pagination: not yet implemented in Sprint 1

## Implemented Endpoints

### GET /api/v1/health

Purpose

- Lightweight health check for service availability.

Request

- Method: `GET`
- Path: `/api/v1/health`
- Body: none
- Query params: none
- Headers: none required

Response

- Status: `200 OK`
- Content-Type: `application/json`
- Body shape:

```json
{
  "status": "ok"
}
```

Example

```bash
curl -X GET http://localhost:8000/api/v1/health
```

```json
{
  "status": "ok"
}
```

### POST /api/v1/projects

- Creates a project.
- Request body:

```json
{
  "name": "Core Research",
  "description": "Main project"
}
```

- Response `200`: success envelope containing created project.

### GET /api/v1/projects

- Lists projects ordered by most recent create time.
- Response `200`: success envelope with project list.

### POST /api/v1/projects/{project_id}/strategies

- Creates a strategy under an existing project.
- Response `404` error code `project_not_found` when project does not exist.

### GET /api/v1/projects/{project_id}/strategies

- Lists strategies for a project.
- Response `404` error code `project_not_found` when project does not exist.

### POST /api/v1/runs

- Creates a queued backtest run.
- Requires header `Idempotency-Key`.
- If the same key is reused for the endpoint, returns the original run payload.
- Stores immutable replay metadata on create:
  - `dataset_version`
  - `config_hash`
  - `seed`

### GET /api/v1/runs

- Lists runs ordered by newest first.
- Optional query filters:
  - `project_id`
  - `strategy_id`
- Response `200`: success envelope with run list including replay metadata fields.

### GET /api/v1/runs/{run_id}

- Fetches a run by ID.
- Includes replay metadata fields: `dataset_version`, `config_hash`, `seed`.
- Response `404` error code `run_not_found` when missing.

### POST /api/v1/runs/{run_id}/cancel

- Cancels run when status is `created`, `queued`, or `running`.
- Response `409` error code `invalid_transition` for disallowed transitions.

### GET /api/v1/runs/{run_id}/tearsheet

- Returns Sprint 1 placeholder tearsheet payload for the run.

### POST /api/v1/datasets/ingestions

- Creates and persists a dataset ingestion request.
- Response `200`: success envelope containing a persisted ingestion payload with:
  - `ingestion_id`
  - `dataset_id`
  - `provider`
  - `asset_class`
  - `version_id`
  - `status` (always `queued` at creation)
  - `created_at`

### GET /api/v1/datasets

- Lists persisted datasets ordered by newest first.
- Response `200`: success envelope containing dataset records with:
  - `dataset_id`
  - `provider`
  - `asset_class`
  - `version_id`
  - `created_at`

### GET /api/v1/datasets/{dataset_id}

- Returns persisted dataset details.
- Response `404` error code `dataset_not_found` when missing.
- Response `200`: success envelope containing `dataset_id`, `provider`, `asset_class`, `version_id`, `created_at`.

### POST /api/v1/validation/walk-forward

- Creates and persists a validation run with:
  - `type`: `walk_forward`
  - `status`: `accepted`
  - request summary payload including submitted `windows`
  - placeholder `result` payload `{ "status": "pending" }`
- Response `200`: success envelope with `validation_id`, `strategy_id`, `type`, `status`, `request_summary`, `result`, `created_at`.

### POST /api/v1/validation/leakage-check

- Creates and persists a validation run with:
  - `type`: `leakage_check`
  - `status`: `accepted`
  - request summary payload `{ "check": "leakage" }`
  - placeholder `result` payload `{ "status": "pending" }`
- Response `200`: success envelope with `validation_id`, `strategy_id`, `type`, `status`, `request_summary`, `result`, `created_at`.

### POST /api/v1/paper/accounts

- Creates and persists a paper account.
- Response `200`: success envelope with `account_id`, `provider`, `label`, `status`, `created_at`.

### POST /api/v1/paper/deployments

- Creates and persists a paper deployment request.
- Requires header `Idempotency-Key`.
- Uses idempotency persistence keyed by endpoint and header value.
- Response `200`: success envelope with `deployment_id`, `account_id`, `strategy_id`, `status`, `created_at`.

### GET /api/v1/paper/deployments/{deployment_id}/drift

- Returns deterministic baseline drift payload derived from persisted deployment state.
- Response `404` error code `deployment_not_found` when missing.
- Response `200`: success envelope with `deployment_id`, `drift_score`, `threshold`, `status`.

### GET /api/v1/market/series

- Returns normalized demo market series payload envelope.
- Required query parameters:
  - `mode` must be `demo`
  - `symbols` comma-separated symbol list
- Optional query parameters:
  - `field`: `open|close|volume` (default `close`)
  - `range`: `1M|3M|6M|1Y|3Y|5Y|ALL` (default `1Y`)
  - `interval`: `1d` (default `1d`)
- Success response `200`:
  - envelope `data` includes `field`, `range`, `interval`, `series`, `warnings`
- Runtime behavior:
  - The demo market provider retries transient Yahoo transport failures before surfacing a provider error.
  - Missing required query parameters still follow framework validation and may return `422`.
- Error responses:
  - `400` with `invalid_symbol`, `invalid_field`, `invalid_range`, `invalid_interval`
  - `503` with `all_symbols_failed` when no symbol can be served

## Error Behavior (Framework Defaults)

- `404 Not Found` for missing routes.
- `405 Method Not Allowed` for unsupported methods.
- `422` with error envelope for request validation failures.
- `500` with error envelope for unhandled runtime failures.

## Demo Market Contract (Implemented)

- Route: `GET /api/v1/market/series`
- Required mode query: `mode=demo`
- Query contract values:
  - `symbols` (required, comma-separated and whitelist-enforced)
  - `field` (`open|close|volume`, default `close`)
  - `range` (`1M|3M|6M|1Y|3Y|5Y|ALL`, default `1Y`)
  - `interval` (`1d`, default `1d`)
- Symbol whitelist:
  - `GC=F`, `^TNX`, `SPY`, `BZ=F`, `CL=F`, `^FCHI`, `EURUSD=X`, `BTC-USD`
- Response `data` shape:
  - `field`, `range`, `interval`
  - `series[]` with `symbol`, `display_name`, `currency`, `provider`, `points[]`, `metadata`
  - `warnings[]` with `symbol`, `code`, `message`
- Series metadata fields:
  - `requested_field`, `served_field`, `point_count`, `lag_days`, `partial`
- Partial-success semantics:
  - If at least one symbol succeeds, returns `200` with `series` plus `warnings`.
  - If no symbols can be served, returns `503` with `all_symbols_failed`.
- Contract error codes:
  - `invalid_symbol`, `invalid_field`, `invalid_range`, `invalid_interval`, `provider_unavailable`, `all_symbols_failed`

Example partial-success payload fragment:

```json
{
  "data": {
    "field": "open",
    "range": "1M",
    "interval": "1d",
    "series": [
      {
        "symbol": "SPY",
        "metadata": {
          "requested_field": "open",
          "served_field": "close",
          "point_count": 20,
          "lag_days": 2,
          "partial": true
        }
      }
    ],
    "warnings": [
      {
        "symbol": "GC=F",
        "code": "provider_unavailable",
        "message": "Yahoo timeout"
      },
      {
        "symbol": "SPY",
        "code": "field_unavailable",
        "message": "Requested field open unavailable; served close instead."
      }
    ]
  },
  "meta": { "request_id": "..." },
  "error": null
}
```

## Test Coverage

- `test_health.py`
- `test_request_id_middleware.py`
- `test_error_envelope.py`
- `test_projects_api.py`
- `test_strategies_api.py`
- `test_runs_api.py`
- `test_idempotency.py`
- `test_datasets_api.py`
- `test_validation_api.py`
- `test_paper_api.py`
- `test_cors.py`
- `test_market_series_api.py`
- `test_unit_demo_market_contract.py`
- `test_unit_demo_market_provider.py`
- `test_unit_demo_market_normalize.py`
- `test_unit_demo_market_service.py`
- `tests/integration/test_api_smoke.py`
- `tests/integration/test_demo_market_contract_snapshot.py`

## Future Endpoint Additions

When adding a new internal endpoint, update this file in the same change set with:

- Method and path
- Request contract
- Response contract
- Error behavior
- Test references
