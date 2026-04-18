# Backend Internal Model Documentation

## Scope

This document describes models currently implemented in backend code for runtime validation and persistence.

## Source of Truth

- Model definitions: `src/backend/app/models.py`
- ORM definitions: `src/backend/app/db/models/*.py`
- Validation tests: `src/backend/tests/test_equity_tick_minimum.py`

## Persistence Models (SQLAlchemy)

### Project (`projects`)

- Fields:
  - `id` (UUID string, primary key)
  - `name` (string, required)
  - `description` (text, optional)
  - `created_at`, `updated_at` (UTC timestamps)
- Relationships:
  - One-to-many with `Strategy`
  - One-to-many with `BacktestRun`

### Strategy (`strategies`)

- Fields:
  - `id` (UUID string, primary key)
  - `project_id` (FK -> `projects.id`)
  - `name` (string, required)
  - `description` (text, optional)
  - `code` (text, optional)
  - `created_at`, `updated_at` (UTC timestamps)
- Relationships:
  - Many-to-one with `Project`
  - One-to-many with `BacktestRun`

### BacktestRun (`backtest_runs`)

- Fields:
  - `id` (UUID string, primary key)
  - `project_id` (FK -> `projects.id`)
  - `strategy_id` (FK -> `strategies.id`)
  - `status` (string)
  - `dataset_version` (string, immutable replay metadata)
  - `config_hash` (string, immutable replay metadata)
  - `seed` (integer, immutable replay metadata)
  - `config` (JSON)
  - `metrics` (JSON)
  - `created_at`, `updated_at` (UTC timestamps)
- Current statuses used in Sprint 1 routes:
  - `queued`
  - `canceled`

### Dataset (`datasets`)

- Fields:
  - `id` (UUID string, primary key)
  - `provider` (string, required)
  - `asset_class` (string, required)
  - `version_id` (string, required, indexed)
  - `created_at`, `updated_at` (UTC timestamps)
- Relationships:
  - One-to-many with `DatasetIngestion`

### DatasetIngestion (`dataset_ingestions`)

- Fields:
  - `id` (UUID string, primary key)
  - `dataset_id` (FK -> `datasets.id`)
  - `status` (string, defaults to `queued`)
  - `created_at`, `updated_at` (UTC timestamps)
- Relationships:
  - Many-to-one with `Dataset`

### ValidationRun (`validation_runs`)

- Fields:
  - `id` (UUID string, primary key)
  - `strategy_id` (string, required)
  - `validation_type` (string, indexed, required)
  - `status` (string, defaults to `accepted`)
  - `request_summary` (JSON, required)
  - `result` (JSON, required; placeholder values in Sprint 2)
  - `created_at`, `updated_at` (UTC timestamps)
- Purpose:
  - Persists walk-forward and leakage-check validation lifecycle records for auditability.

### PaperAccount (`paper_accounts`)

- Fields:
  - `id` (UUID string, primary key)
  - `provider` (string, required)
  - `label` (string, required)
  - `status` (string, defaults to `active`)
  - `created_at`, `updated_at` (UTC timestamps)
- Relationships:
  - One-to-many with `PaperDeployment`

### PaperDeployment (`paper_deployments`)

- Fields:
  - `id` (UUID string, primary key)
  - `account_id` (FK -> `paper_accounts.id`)
  - `strategy_id` (string, indexed, required)
  - `status` (string, defaults to `queued`)
  - `created_at`, `updated_at` (UTC timestamps)
- Relationships:
  - Many-to-one with `PaperAccount`
- Drift baseline notes:
  - Drift score is deterministically derived from persisted deployment identifiers.
  - Threshold baseline is fixed at `0.15` for Sprint 2 monitoring.

### IdempotencyKey (`idempotency_keys`)

- Composite primary key:
  - `key`
  - `endpoint`
- Additional fields:
  - `resource_type`
  - `resource_id`
  - `response_body` (JSON)
  - `created_at` (UTC timestamp)
- Purpose:
  - Stores prior POST response payload for idempotent endpoint handling.

## Implemented Models

### EquityTickPriceMinimum

Purpose

- Defines the absolute minimum payload required for an equity tick event.

Python Definition

- Base type: `pydantic.BaseModel`
- Config: `str_strip_whitespace=True`

Fields

| Field        | Type     | Required | Constraints                         |
| ------------ | -------- | -------- | ----------------------------------- |
| symbol       | string   | Yes      | Minimum length 1, must be uppercase |
| ts_event_utc | datetime | Yes      | Must be timezone-aware and UTC      |
| price        | float    | Yes      | Must be greater than 0              |

Validation Rules

- `symbol` validator:
  - Converts value to uppercase for comparison.
  - Rejects input if original value is not already uppercase.
  - Error message: `symbol must be uppercase`.
- `ts_event_utc` validator:
  - Rejects naive datetime values with no timezone info.
  - Rejects timezone-aware datetime values that are not UTC.
  - Error messages:
    - `ts_event_utc must be timezone-aware UTC`
    - `ts_event_utc must be UTC`
- `price` field validation:
  - Rejects `0` and negative values due to `gt=0`.

Valid Payload Example

```json
{
  "symbol": "AAPL",
  "ts_event_utc": "2026-04-10T14:30:00Z",
  "price": 198.42
}
```

Invalid Payload Examples

Lowercase symbol

```json
{
  "symbol": "Aapl",
  "ts_event_utc": "2026-04-10T14:30:00Z",
  "price": 198.42
}
```

Naive timestamp

```json
{
  "symbol": "AAPL",
  "ts_event_utc": "2026-04-10T14:30:00",
  "price": 198.42
}
```

Non-positive price

```json
{
  "symbol": "AAPL",
  "ts_event_utc": "2026-04-10T14:30:00Z",
  "price": 0
}
```

## Test Coverage

`src/backend/tests/test_equity_tick_minimum.py` verifies:

- Valid payload is accepted.
- Non-uppercase symbol is rejected.
- Non-UTC or timezone-naive timestamp is rejected.
- Non-positive price is rejected.

## Data Persistence Note

Current repository state does not yet define a production ORM model or migration for equity ticks. This model is a runtime validation contract and can later map to relational schema in a persistence layer.

## Future Model Additions

When adding a new backend model, update this file in the same change set with:

- Field-level constraints
- Custom validator behavior
- Valid and invalid payload examples
- Test references

## Demo Market Model Contracts (Implemented)

The following Pydantic contracts are implemented in `src/backend/app/schemas/demo_market.py` and are used by the live market-series endpoint:

- Enums
  - `DemoMarketField`: `open`, `close`, `volume`
  - `DemoMarketRange`: `1M`, `3M`, `6M`, `1Y`, `3Y`, `5Y`, `ALL`
  - `DemoMarketInterval`: `1d`
- Query model
  - `DemoMarketSeriesQuery`
  - Fields: `mode` (literal `demo`), `symbols`, `field` (default `close`), `range` (default `1Y`), `interval` (default `1d`)
  - Symbols support comma-separated CSV parsing into ordered list
- Response payload models
  - `DemoMarketPoint`
  - `DemoMarketSeriesMetadata`
  - `DemoMarketSeriesItem`
  - `DemoMarketWarning`
  - `DemoMarketSeriesPayload`
- Validation helper functions
  - `parse_symbols_csv` with whitelist enforcement and structured `invalid_symbols` details
  - `parse_field`, `parse_range`, `parse_interval` with explicit domain error-code mapping
- Domain error code constants
  - `invalid_symbol`, `invalid_field`, `invalid_range`, `invalid_interval`, `provider_unavailable`, `all_symbols_failed`

Validation coverage for these contracts is implemented in `src/backend/tests/test_unit_demo_market_contract.py`.

## Demo Market Provider Abstractions (Implemented)

Task 025 introduces provider-side raw market data contracts in `src/backend/app/services/demo_market/contracts.py`:

- `DemoMarketRawBar`
  - `timestamp` (epoch seconds)
  - `open` (float or null)
  - `close` (float or null)
  - `volume` (float or null)
- `DemoMarketProviderSeries`
  - `symbol`
  - `display_name`
  - `currency`
  - `provider`
  - `bars` (`DemoMarketRawBar[]`)
- `DemoMarketProviderFailure`
  - `symbol`
  - `code`
  - `message`
- `DemoMarketProviderResult`
  - `series` (`DemoMarketProviderSeries[]`)
  - `failures` (`DemoMarketProviderFailure[]`)
- `DemoMarketProvider` protocol
  - `fetch(symbols, data_range, interval)` for multi-symbol provider pulls.

Yahoo adapter implementation is provided in `src/backend/app/services/demo_market/provider_yahoo.py`.
It maps symbol-level upstream failures into `provider_unavailable` failure entries while allowing remaining symbols to continue.

## Demo Market Normalization Primitives (Implemented)

Task 026 introduces deterministic normalization helpers in `src/backend/app/services/demo_market/normalize.py`:

- `normalize_points_from_bars`
  - sorts by source timestamp
  - converts timestamps to ISO `YYYY-MM-DD`
  - keeps one deterministic value per day (latest-in-day overwrite)
  - drops rows with null or non-numeric values for selected field
- `calculate_lag_days`
  - computes calendar-day delta from latest point date to request date
  - clamps negative deltas to `0`
- `build_series_metadata`
  - sets `point_count`, `lag_days`, and field metadata
- `build_stale_data_warning`
  - emits `stale_data` warning payload when `lag_days > 31`

Normalization coverage is implemented in `src/backend/tests/test_unit_demo_market_normalize.py`.

## Demo Market Aggregation and Cache Layer (Implemented)

Task 027 introduces orchestration and short-lived cache components:

- `src/backend/app/services/demo_market/cache.py`
  - `DemoMarketResponseCache` with TTL-based cache entries
  - cache key tuple: `(symbols, field, range, interval)`
  - returns deep copies of cached payloads to prevent caller mutation side effects
- `src/backend/app/services/demo_market/service.py`
  - `DemoMarketSeriesService.get_series(...)`
  - preserves requested symbol order in output
  - applies field fallback to `close` when requested field has no usable points
  - emits `field_unavailable` warning when fallback is applied
  - emits provider and stale-data warnings at symbol level
  - raises `all_symbols_failed` when no symbols can be served

Service and cache behavior coverage is implemented in `src/backend/tests/test_unit_demo_market_service.py`.

API wiring for these contracts is implemented in `src/backend/app/api/v1/market_series.py`.

Partial success semantics are represented as:

- one or more `series` entries returned in request-symbol order
- symbol-level warnings emitted for fallback, stale data, and provider failures
- `metadata.partial=true` for entries that required field fallback
