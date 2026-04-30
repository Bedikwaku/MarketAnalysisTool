# BUG-001: CRITICAL - Demo Market Series API Path Mismatch

## Summary

Users selecting assets on the Demo page receive `http_error: Not Found` because the frontend and backend API paths don't match.

## Root Cause

- **Frontend endpoint**: `/api/v1/demo/market/series` (with `mode` query parameter)
- **Backend endpoint**: `/api/v1/market/series` (expects `mode=demo` as query parameter)
- The frontend is adding `/demo` to the path, causing a 404

## Failing Test Steps

1. Navigate to Demo Mode page
2. Select any asset (e.g., SPY, Gold)
3. **Expected**: Chart renders with data
4. **Actual**: Error displays: `http_error: Not Found`

## Files Affected

- **Frontend**: [src/frontend/src/api/client.ts](../../../src/frontend/src/api/client.ts) line 323
  - Calls: `/api/v1/demo/market/series`
- **Backend**: [src/backend/app/api/v1/market_series.py](../../../src/backend/app/api/v1/market_series.py) line 24
  - Provides: `GET /api/v1/market/series` (with `mode` query param)

## Option A: Fix Frontend

Change frontend to match backend contract (recommended):

```typescript
// FROM:
`/api/v1/demo/market/series?${query.toString()}`
// TO:
`/api/v1/market/series?mode=demo&${query.toString()}`;
```

## Option B: Fix Backend

Add a route alias for `/api/v1/demo/market/series` that redirects to the canonical path.

## Recommendation

**Option A** - Fix frontend to match the documented backend contract. The backend correctly expects `mode` as a query parameter per the design spec (see backlog/CTO/ToDo/023).

## Severity

🔴 **CRITICAL** - Demo mode is completely broken for asset selection.

## Related CTO Task

- Task 028: Add demo market series endpoint and router wiring
- Design spec: backlog/CTO/ToDo/023 (line 37)

## Resolution Status

✅ **RESOLVED** (2026-04-30)

**Fix Applied**: Option A - Frontend API client updated to call correct endpoint

**Evidence**:

- ✅ Contract test passing: `tests/api-backend-contract.integration.test.ts`
- ✅ E2E test passing: `tests/demo-mode.e2e-comprehensive.test.tsx`
- Demo mode asset selection working correctly
