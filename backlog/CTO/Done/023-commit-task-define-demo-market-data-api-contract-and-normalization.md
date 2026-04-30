# Commit Task 023: Define Demo Market Data API Contract and Normalization

Status: Completed
Date Completed: 2026-04-30

## Decomposition

This task has been split into single-commit tasks for execution in order:

- 024-commit-task-add-demo-market-contract-schemas-and-query-validation.md
- 025-commit-task-add-demo-market-provider-adapter-and-yahoo-implementation.md
- 026-commit-task-add-demo-market-normalization-service-rules-n1-n3-n5.md
- 027-commit-task-add-demo-market-aggregation-partial-success-and-cache.md
- 028-commit-task-add-demo-market-series-endpoint-and-router-wiring.md
- 029-commit-task-add-demo-market-service-and-api-tests.md
- 030-commit-task-update-demo-market-api-and-model-docs.md

Keep this file as the parent scope reference. Execute child tasks in numeric order.

## Goal

Define and implement a single backend contract for Demo Mode market plotting so frontend can request multi-asset daily data in one call with stable, normalized response shape.

## Why This Task Exists

Task 022 defines UX scope and required symbols. This task removes integration ambiguity by locking:

- endpoint path and query contract
- response envelope and series schema
- symbol mapping policy
- normalization rules and fallback behavior

## API Contract (Internal)

### Endpoint

- Method: `GET`
- Path: `/api/v1/market/series`

### Query Parameters

- `mode` (required): must be `demo`
  - example: `mode=demo`
- `symbols` (required): comma-separated list from allowed set
  - example: `symbols=SPY,BTC-USD,^TNX`
- `field` (optional): one of `open|close|volume`
  - default: `close`
- `range` (optional): one of `1M|3M|6M|1Y|3Y|5Y|ALL`
  - default: `1Y`
- `interval` (optional): only `1d` allowed for MVP
  - default: `1d`

### Allowed Symbol Set (MVP Curated)

- `GC=F` (Gold)
- `^TNX` (US 10Y Treasury yield)
- `SPY` (SPDR S&P 500 ETF)
- `BZ=F` (Brent crude futures)
- `CL=F` (WTI crude futures)
- `^FCHI` (CAC 40 used for FTSE 40 request)
- `EURUSD=X` (EUR/USD)
- `BTC-USD` (Bitcoin)

### Success Response Shape

Response must follow existing backend success envelope:

```json
{
  "data": {
    "field": "close",
    "range": "1Y",
    "interval": "1d",
    "series": [
      {
        "symbol": "SPY",
        "display_name": "SPY",
        "currency": "USD",
        "provider": "yahoo",
        "points": [
          { "date": "2026-01-02", "value": 580.12 },
          { "date": "2026-01-03", "value": 578.44 }
        ],
        "metadata": {
          "requested_field": "close",
          "served_field": "close",
          "point_count": 252,
          "lag_days": 3,
          "partial": false
        }
      }
    ],
    "warnings": [
      {
        "symbol": "^TNX",
        "code": "field_unavailable",
        "message": "Requested field volume unavailable; served close instead."
      }
    ]
  },
  "meta": { "request_id": "..." },
  "error": null
}
```

### Error Response Shape

Use existing error envelope with these explicit codes where applicable:

- `invalid_symbol`
- `invalid_field`
- `invalid_range`
- `invalid_interval`
- `provider_unavailable`
- `all_symbols_failed`

Status semantics:

- `400` for `invalid_symbol`, `invalid_field`, `invalid_range`, `invalid_interval`
- `503` for `provider_unavailable`

Example:

```json
{
  "data": null,
  "meta": { "request_id": "..." },
  "error": {
    "code": "invalid_symbol",
    "message": "One or more symbols are not allowed in demo mode.",
    "details": {
      "invalid_symbols": ["AAPL"]
    }
  }
}
```

## Normalization Rules (Must Implement)

- Rule N1: Date axis
  - Use ISO date `YYYY-MM-DD`.
  - Sort ascending by date.
  - Keep only daily bars.

- Rule N2: Field handling
  - Serve requested `field` when available.
  - If unavailable for a symbol:
    - fallback order: `close` for price-like instruments
    - if no fallback exists, omit symbol points and emit warning
  - Always report `requested_field` and `served_field` in metadata.

- Rule N3: Null and invalid values
  - Drop rows with null/non-numeric values for chosen field.
  - Do not fail whole response for per-symbol null rows.

- Rule N4: Partial success behavior
  - If at least one symbol succeeds, return `200` with populated `series` and `warnings` for failed symbols.
  - Return error `all_symbols_failed` only when none can be served.

- Rule N5: Lag calculation
  - `lag_days` = calendar day difference between latest available point and request date.
  - If `lag_days` > 31, emit warning code `stale_data`.

- Rule N6: Response consistency
  - `series` item order must follow requested symbol order.
  - Preserve deterministic output for the same upstream payload.

## Backend Implementation Notes

- Implement in new API module under `src/backend/app/api/v1/`.
- Add service layer under `src/backend/app/services/` for provider fetch + normalization.
- Add provider adapter abstraction now (single provider implementation is fine for MVP).
- Add short-lived server-side cache for `(symbols, field, range, interval)` tuple.

## Frontend Consumption Contract

- Frontend should call only `/api/v1/market/series` with `mode=demo`.
- Frontend should render all `series` with non-empty `points`.
- Frontend should surface `warnings` non-blockingly in Demo Mode console.

## Tests Required

- API tests:
  - valid multi-symbol request returns normalized envelope
  - invalid symbol returns `invalid_symbol`
  - unsupported field/range/interval validation
  - partial success behavior with warnings
  - all symbols failed behavior
- Service tests:
  - date sorting and null filtering
  - field fallback logic per symbol
  - lag calculation and stale warning behavior
- Integration test:
  - frontend-expected response contract snapshot

## Acceptance Criteria

- Endpoint is implemented and documented in `technical documents/backend/api.md`.
- Response shape matches this task contract exactly.
- Partial success and warning semantics are implemented.
- Symbol whitelist is enforced exactly to MVP list.
- Tests pass for validation, normalization, and partial failure handling.

## Estimate

- 1 to 2 working days incremental effort when built immediately after Task 022.

## Plan

1. Execute child tasks in numeric order (024 through 030), keeping contract constants centralized.
2. Lock schema definitions first, then provider adapter, then normalization and aggregation layers.
3. Add API routing only after service layer is deterministic and testable.
4. Complete API/service/integration tests before doc sync to avoid contract drift.
5. Finalize docs in `technical documents/backend/api.md` and `technical documents/backend/model.md` after tests pass.

## Assistance Needed

- QA: browser-driver validation for Demo Mode flow once endpoint is live and stable.
