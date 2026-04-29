# MarketAnalysisTool

## Setup

### Prerequisites

1. Install Python 3.12+.
2. Install Node.js 22+.

### Backend Setup

1. From the repository root, set up the backend virtual environment:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup_backend_venv.ps1
```

2. Activate the backend environment:

```powershell
.\src\backend\.venv\Scripts\Activate.ps1
```

### Frontend Setup

1. Install frontend dependencies:

```powershell
Set-Location .\src\frontend
npm install
Set-Location ..\..
```

## Development Runbook

**IMPORTANT:** The backend AND frontend dev servers must run simultaneously in separate terminals. The frontend cannot display data without a reachable backend.

### Terminal 1: Backend API (ALWAYS START FIRST)

1. Change to the backend directory:

```powershell
Set-Location .\src\backend
```

2. Start FastAPI with auto-reload on port 8000:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**Expected output:**
```
INFO:     Application startup complete
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

3. Verify backend is reachable:

```powershell
Invoke-WebRequest -Uri "http://localhost:8000/health"
# Should return: 200 OK
```

### Terminal 2: Frontend UI (START AFTER BACKEND IS READY)

1. Change to the frontend directory:

```powershell
Set-Location .\src\frontend
```

2. Start the frontend dev server (runs on port 5173):

```powershell
npm run dev
```

**Expected output:**
```
  VITE v... dev server running at:

  ➜  Local:   http://localhost:5173/
  ➜  press h + enter to show help
```

3. Open your browser to http://localhost:5173

**Default backend URL:** The frontend targets `http://localhost:8000` for backend API calls.

### Environment Variable Overrides

To override the backend URL for frontend requests:

```powershell
$env:VITE_BACKEND_BASE_URL="http://localhost:8000"
npm run dev
```

To enable verbose frontend API diagnostics in the browser console:

```powershell
$env:VITE_LOG_LEVEL="debug"
npm run dev
```

To tune frontend API timeout behavior (milliseconds):

```powershell
$env:VITE_BACKEND_REQUEST_TIMEOUT_MS="8000"
npm run dev
```

## Quality Commands

### Backend

```powershell
Set-Location .\src\backend
pytest
```

### Frontend

```powershell
Set-Location .\src\frontend
npm run lint
npm run test
npm run build
```

## Production Run

### Backend

1. Change to backend directory:

```powershell
Set-Location .\src\backend
```

2. Start FastAPI in production mode (no reload):

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

To raise backend logging verbosity in either mode:

```powershell
$env:LOG_LEVEL="DEBUG"
```

Then start the backend process.

### Frontend

1. Build frontend assets:

```powershell
Set-Location .\src\frontend
npm run build
```

2. Preview production build:

```powershell
npm run preview
```

## Troubleshooting

### Frontend Shows `network_error: Failed to reach backend at http://localhost:8000. Failed to fetch`

**What this means:** The frontend dev server is running, but the backend at `http://localhost:8000` is not reachable.

**Verify backend is running:**

```powershell
Invoke-WebRequest -Uri "http://localhost:8000/health"
```

**Should return:** 200 OK  
**If returns:** Connection timeout or 404 — the backend is not running or not reachable.

**Solution:**

1. Ensure Terminal 1 (Backend) is running the FastAPI app on port 8000
2. Check for error messages in the backend terminal
3. Verify firewall is not blocking localhost:8000
4. Try stopping the backend, waiting 2 seconds, then restarting it
5. Refresh the frontend page after backend is confirmed reachable

### Backend venv imports

If you see errors like `ModuleNotFoundError: No module named 'sqlalchemy'`, reinstall dependencies into the active backend virtual environment:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup_backend_venv.ps1
```

Then reactivate the venv and start the server again.

### Frontend dependency issues

If frontend commands fail due to missing packages, reinstall:

```powershell
Set-Location .\src\frontend
npm install
```

### CORS and Backend Configuration

The backend is configured to allow cross-origin requests from `localhost:*` (any port on localhost). This enables the frontend dev server (running on port 5173) to communicate with the backend (running on port 8000).

**CORS Details:**
- **Origins allowed:** `http://localhost:*` (any localhost port)
- **Methods allowed:** GET, POST, PUT, DELETE
- **Credentials:** Allowed (for cookies/authentication if needed)
- **Configuration:** See `src/backend/app/main.py` for the CORS middleware setup

This is intentional for local development and is restricted to localhost only. Production deployments use appropriate CORS settings for the frontend domain.
