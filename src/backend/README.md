# Backend (FastAPI)

## Stack

- Python 3.12
- FastAPI
- Pytest

## Setup

1. Run from repo root: powershell -ExecutionPolicy Bypass -File scripts/setup_backend_venv.ps1
2. Activate: .\\src\\backend\\.venv\\Scripts\\Activate.ps1

## Commands

- Run tests: pytest
- Run API: uvicorn app.main:app --reload --port 8000

## Troubleshooting

If startup fails with `ModuleNotFoundError` (for example `sqlalchemy`), rerun setup to install current dependencies:

- powershell -ExecutionPolicy Bypass -File scripts/setup_backend_venv.ps1
