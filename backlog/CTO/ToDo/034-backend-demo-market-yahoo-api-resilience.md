# Task: Improve Demo Market Yahoo API Resilience

## Owner

CTO

## Date Created

2026-04-30

## Objective

Add retry logic, increase timeout, and improve resilience for Yahoo Finance API calls in demo market service. Currently, any Yahoo API failure results in a 503 error that blocks the entire demo mode feature.

## Background

### Current Issue (QA-HIGH-002)

When Yahoo Finance API fails (rate limiting, timeout, transient outage), the backend returns `503 Service Unavailable` with `all_symbols_failed` error code. This makes demo mode completely unusable.

### Root Causes

1. **No retry mechanism**: Single attempt per symbol; rate limits block immediately
2. **Short timeout**: 8 second default is too aggressive for slow connections
3. **No backoff**: No exponential backoff for rate limiting scenarios
4. **No circuit breaker**: Cascading failures possible
5. **No caching**: Each request hits the external API fresh

### Failed Scenarios

```
GET /api/v1/market/series?mode=demo&symbols=GC%3DF%2C%5ETNX
503 Service Unavailable
{
  "code": "all_symbols_failed",
  "message": "No symbols could be served for this request."
}
```

## Scope

- Add exponential backoff retry logic (2-3 retries, 200ms initial delay)
- Increase timeout from 8s to 12-15s
- Add connection pooling for Yahoo API client
- Maintain "all or nothing" validation (don't return partial data)
- Add logging for provider failures (rate limit vs timeout vs other)

## Deliverables

1. Updated `src/backend/app/services/demo_market/provider_yahoo.py`:
   - Retry decorator with exponential backoff
   - Configurable timeout (12s minimum)
   - Failure logging with error classification

2. New integration tests:
   - Rate limit retry scenario (HTTP 429)
   - Timeout recovery scenario
   - Mixed success/failure scenario
   - Circuit breaker behavior (stretch goal)

3. Observability:
   - Log provider errors with request_id correlation
   - Track retry counts and final success rate

## Acceptance Criteria

- ✅ At least 2-3 retries with exponential backoff on transient failures
- ✅ Timeout increased to 12+ seconds
- ✅ Connection pooling implemented for Yahoo client
- ✅ Integration tests validate all failure modes
- ✅ Logs include failure classification (rate_limit, timeout, other)
- ✅ Demo mode works reliably with typical symbols (SPY, QQQ, AAPL, etc.)
- ✅ No breaking changes to API contract or error codes

## Test Evidence

### Frontend Tests (Already Passing)

- ✅ `demo-mode.browser-flow.test.tsx`: Error display when all symbols fail
- ✅ `api-backend-contract.integration.test.ts`: Correct endpoint and params

### Backend Tests (To Be Implemented)

- `test_yahoo_provider_failure_scenarios.py`: Rate limit, timeout, mixed scenarios

## Effort Estimate

- **Complexity**: Medium
- **Implementation**: 2-3 days
- **Testing**: 1-2 days
- **Total**: ~3-5 days

## Related

- QA Bug: `backlog/QA/bug-fixes/002-HIGH-demo-market-yahoo-api-all-symbols-failed.md`
- QA Task: `backlog/QA/Done/QA-SESSION-2026-04-29-API-CONTRACT-FIXES.md` (analysis)

## Priority

High (blocking demo mode usability)

## Dependencies

None (can be completed independently)

## Notes

- Frontend error handling is already working (test passing)
- The issue is purely backend resilience
- Design decision to return 503 on all-symbols-failed is correct
- Mitigation is to prevent the all-symbols-failed scenario with retries
