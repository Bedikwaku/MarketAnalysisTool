severity: HIGH
status: open
status: pending_cto_implementation
root_cause: backend_no_retries
cto_task: backlog/CTO/ToDo/034-backend-demo-market-yahoo-api-resilience.md

---

## CTO Task Created

- **Task**: [034-backend-demo-market-yahoo-api-resilience.md](../../CTO/ToDo/034-backend-demo-market-yahoo-api-resilience.md)
- **Date**: 2026-04-30
- **Assigned To**: CTO
- **Effort**: 3-5 days

### Frontend Status: ✅ READY

- Error handling is working correctly
- Test: `demo-mode.browser-flow.test.tsx` - "surfaces all_symbols_failed when the backend responds with provider failure" - PASSING
- No frontend changes needed; waiting for backend retry logic improvement

### Next Steps

1. CTO to implement retry logic and timeout improvements
2. QA to validate with test data that reproduces the issue
3. E2E testing in staging environment with simulated Yahoo API failures

# BUG-002-HIGH-demo-market-yahoo-api-all-symbols-failed

## Issue Summary

When selecting assets in Demo mode (especially `GC=F`, `^TNX`), the backend returns **503 Service Unavailable** with error: `all_symbols_failed: No symbols could be served for this request.`

## User Impact

- Demo mode is unusable when Yahoo Finance API fails
- No visual feedback on whether this is temporary or permanent
- No retry mechanism for transient failures

## Root Cause Analysis

### Expected Behavior (Design)

- When all symbols fail to fetch from Yahoo API → Return 503 with `all_symbols_failed` error code
- This is **intentional**: The service refuses to return incomplete data

### Actual Failure Scenarios (Observed in Production)

The 503 can occur due to:

1. **Yahoo API Rate Limiting (HTTP 429)**
   - Repeated rapid requests trigger rate limits
   - No backoff or retry mechanism in client code
   - Timeout: 8 seconds (default)

2. **Network Timeout**
   - Yahoo API endpoint unreachable
   - Slow network response > 8 second timeout
   - No retry on timeout

3. **Yahoo API Format Changes**
   - API response structure changed
   - Symbol format incompatibility (especially `^TNX`, `GC=F`)

4. **Yahoo API Availability**
   - Temporary service outage
   - Regional blocking or access restrictions

## Test Results

### Failing Scenario

```
GET /api/v1/market/series?mode=demo&symbols=GC%3DF%2C%5ETNX&field=volume&range=1Y&interval=1d HTTP/1.1
503 Service Unavailable

{
  "error": {
    "code": "all_symbols_failed",
    "message": "No symbols could be served for this request.",
    "details": {
      "symbols": ["GC=F", "^TNX"]
    }
  },
  "meta": {"request_id": "..."}
}
```

### Why This Happens

1. Provider calls Yahoo API for each symbol sequentially
2. If all calls fail (rate limited, timeout, etc.), `payload_series` is empty
3. Service raises 503 error with `all_symbols_failed` code

## Mitigation Strategies

### Immediate Actions (For Frontend UX)

1. Display user-friendly message: "Market data temporarily unavailable. Please try again in a moment."
2. Add manual retry button
3. Recommend selected subset of symbols that may succeed

### Recommended Backend Fixes (For CTO)

**Priority 1 (Medium effort, High impact):**

- Add exponential backoff retry (e.g., 2-3 retries with 200ms delay)
- Increase timeout to 12-15 seconds for slow connections
- Implement connection pooling to Yahoo API

**Priority 2 (Higher effort):**

- Add circuit breaker for Yahoo API failures
- Cache successful responses for 5-10 minutes
- Fallback to mock data with stale data warning when real API fails
- Switch to alternative data provider (IEX Cloud, Alpha Vantage, etc.)

**Priority 3 (Observability):**

- Log provider errors with full stack trace
- Track rate limit vs timeout vs other failures
- Alert on sustained provider failures (e.g., 5+ consecutive failures)

## Files

### Related Test

- [tests/integration/test_yahoo_provider_failure_scenarios.py](../../../tests/integration/test_yahoo_provider_failure_scenarios.py) - NEW: Diagnostic tests for all failure modes

### Related Code

- [src/backend/app/services/demo_market/provider_yahoo.py#L40-L60](../../../src/backend/app/services/demo_market/provider_yahoo.py#L40-L60) - Provider fetch logic (no retries)
- [src/backend/app/services/demo_market/service.py#L142-L148](../../../src/backend/app/services/demo_market/service.py#L142-L148) - All-symbols-failed error handling
- [src/frontend/tests/demo-mode.e2e-comprehensive.test.tsx#L618](../../../../src/frontend/tests/demo-mode.e2e-comprehensive.test.tsx#L618) - Frontend test for http_error scenario

## Success Criteria for Fix

1. ✅ Retry mechanism reduces rate limit failures by >50%
2. ✅ Timeout increased from 8s to 12s (or more)
3. ✅ Frontend displays user-friendly error message with retry option
4. ✅ At least 1 successful asset retrieval in typical demo session
5. ✅ New integration tests validate all failure scenarios
