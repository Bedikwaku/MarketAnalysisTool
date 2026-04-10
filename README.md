# MarketAnalysisTool

## Setup: Run Dev and Prod Servers

### Prerequisites

1. Install Python 3.12+.
2. From the repository root, set up the backend virtual environment:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup_backend_venv.ps1
```

3. Activate the environment:

```powershell
.\src\backend\.venv\Scripts\Activate.ps1
```

### Run Development Server

1. Change to the backend directory:

```powershell
Set-Location .\src\backend
```

2. Start FastAPI with auto-reload:

```powershell
uvicorn app.main:app --reload --port 8000
```

### Troubleshooting Venv Imports

If you see errors like `ModuleNotFoundError: No module named 'sqlalchemy'`, reinstall dependencies into the active backend virtual environment:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup_backend_venv.ps1
```

Then reactivate the venv and start the server again.

### Run Production Server

1. Change to the backend directory:

```powershell
Set-Location .\src\backend
```

2. Start FastAPI in production mode (no reload):

```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000
```
