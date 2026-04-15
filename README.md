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

Run backend and frontend in separate terminals.

### Terminal 1: Backend API

1. Change to the backend directory:

```powershell
Set-Location .\src\backend
```

2. Start FastAPI with auto-reload:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

### Terminal 2: Frontend UI

1. Change to the frontend directory:

```powershell
Set-Location .\src\frontend
```

2. Start the frontend dev server:

```powershell
npm run dev
```

By default, the frontend targets http://localhost:8000 for backend API calls.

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
