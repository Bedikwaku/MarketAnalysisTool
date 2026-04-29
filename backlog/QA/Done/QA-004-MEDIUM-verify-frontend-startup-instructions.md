---
severity: MEDIUM
status: Done
completed_date: 2026-04-29
---

# QA-004: Verify Frontend Startup Instructions and Network Connectivity

## Summary

When the frontend dev server isn't running, the /runs page (and other pages) show `network_error: Failed to reach backend at http://localhost:8000. Failed to fetch`. This is expected, but the README doesn't clearly document how to start both backend and frontend for a working development environment.

## Root Cause

Users may not know:
1. Backend AND frontend dev servers must both be running
2. Backend runs on port 8000
3. Frontend runs on a different port (likely 5173 for Vite)
4. Frontend only talks to backend after dev servers are fully ready

## Scope

- Update [README.md](c:\Career\MarketAnalysisTool\README.md) with clear startup instructions
- Verify frontend correctly points to backend at http://localhost:8000
- Document expected behavior when backend/frontend is missing
- Add integration tests that exercise the frontend with the backend running and confirm the expected page-level network behavior

## Completed Work

✅ **README Updates:**
- Updated Development Runbook section with clear instructions emphasizing both servers must run
- Added "ALWAYS START FIRST" note for backend
- Documented backend on port 8000, frontend on port 5173
- Added health check verification command: `Invoke-WebRequest -Uri "http://localhost:8000/health"`
- Added troubleshooting section for `network_error: Failed to reach backend`
- Added CORS documentation explaining localhost:* configuration

✅ **Integration Tests Created:**
- `src/frontend/tests/integration-readme-startup.test.ts` — 4 frontend connectivity tests
  - Verifies health check endpoint is reachable
  - Verifies API endpoint is reachable
  - Verifies network error handling when backend is unreachable
  - Verifies CORS headers for localhost
  
- `src/backend/tests/integration_health_check.py` — 12 backend health check tests
  - Verifies /health endpoint returns 200 OK
  - Verifies JSON response with status field
  - Verifies no authentication required
  - Verifies fast response time (<100ms)
  - Verifies CORS headers
  - Verifies API endpoints are reachable

## Test Results

✅ All backend tests: **130/130 passing**
✅ All frontend tests: **21/21 passing** (after QA-004 tests added)

## Acceptance Criteria Met

- [x] README clearly states both backend AND frontend must run in separate terminals
- [x] Frontend dev server startup command is documented
- [x] Frontend URL is documented (http://localhost:5173)
- [x] Backend must start before frontend (emphasized)
- [x] User is told which errors to expect if backend/frontend is missing
- [x] CORS configuration is documented
- [x] Integration test coverage verifies the app behavior when both servers are up
- [x] Integration test coverage verifies the network_error state when the backend is down

## Related Commits

- `[qa-004] update README with frontend startup instructions and add integration tests`

## Impact

Users starting development will now have clear step-by-step instructions including:
- Start backend first on port 8000
- Start frontend second on port 5173
- Troubleshooting guide for network_error
- Explanation of CORS configuration

This prevents the initial confusion of seeing "network_error" when only frontend is running.
