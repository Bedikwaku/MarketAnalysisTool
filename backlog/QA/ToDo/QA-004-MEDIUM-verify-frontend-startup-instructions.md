---
severity: MEDIUM
status: open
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

## Current Startup Process

From the README:

**Backend (Terminal 1):**
```powershell
Set-Location .\src\backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**Frontend (Terminal 2):**
- Not documented! Need to add:
```powershell
Set-Location .\src\frontend
npm run dev
```

## Acceptance Criteria

- [ ] README clearly states both backend AND frontend must run in separate terminals
- [ ] Frontend dev server startup command is documented
- [ ] Frontend URL is documented (likely http://localhost:5173)
- [ ] Backend must start before frontend
- [ ] User is told which errors to expect if backend/frontend is missing
- [ ] CORS configuration is documented (backend allows localhost:*)
- [ ] Integration test coverage verifies the app behavior when both servers are up
- [ ] Integration test coverage verifies the network_error state when the backend is down

## Related Files

- [README.md](../../README.md) — Update with frontend startup instructions
- [src/frontend/src/api/client.ts](../../src/frontend/src/api/client.ts) — Hardcoded localhost:8000 default
- [src/backend/app/main.py](../../src/backend/app/main.py) — CORS allows localhost:*

## Recommendation

Low-effort, high-impact ticket. Update README, test with fresh clone, verify clear instructions prevent confusion.
