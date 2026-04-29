---
severity: LOW
status: open
---

# QA-005: Add Backend Health Check Endpoint

## Summary

The frontend tries to ping `http://localhost:8000/health` to verify backend is running, but the backend doesn't have a health check endpoint defined. This returns 404 Not Found instead of 200 OK.

## Observed Behavior

```powershell
Invoke-WebRequest -Uri "http://localhost:8000/health"
# Returns: 404 Not Found
```

But the API works fine:
```powershell
Invoke-WebRequest -Uri "http://localhost:8000/api/v1/projects"
# Returns: 200 OK
```

## Root Cause

No GET /health endpoint defined in the FastAPI router.

## Scope

- Add simple health check endpoint to backend
- Should return 200 OK with minimal payload
- Used by frontend to verify backend is alive
- Add integration tests that call `/health` and verify the frontend startup check can rely on it

## Proposed Implementation

Add to `src/backend/app/main.py` or `src/backend/app/api/v1/router.py`:

```python
@app.get("/health")
async def health_check():
    return {"status": "ok"}
```

## Acceptance Criteria

- [ ] GET /health returns 200 OK
- [ ] Response body contains status indicator
- [ ] Endpoint requires no authentication
- [ ] Backend tests verify health check works
- [ ] Integration test verifies `/health` returns 200 from the running app

## Related Issues

- Health check could help frontend detect backend availability before making API calls
- Could be used for deployment health probes (e.g., Kubernetes liveness/readiness checks)

## Recommendation

Nice-to-have for a more robust startup experience. Low effort, improves observability.
