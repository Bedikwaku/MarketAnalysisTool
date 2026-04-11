# Frontend

Web app-first research UI built with React, TypeScript, and Vite.

## Requirements

- Node.js 22+

## Install

```bash
cd src/frontend
npm install
```

## Run Locally

```bash
npm run dev
```

Default backend base URL is `http://localhost:8000`.

To override it, set:

```bash
VITE_BACKEND_BASE_URL=http://localhost:8000
```

## Quality Commands

```bash
npm run lint
npm run test
npm run build
```

## Current Routes

- `/` shared app shell + health status panel
- `/runs` run creation, run list, run detail, and cancel workflow
- `/compare` comparison entry route (Task 021 extends this route)

## Runs Workflow (Task 020)

The `/runs` screen currently supports:

- Project and strategy selection
- Run creation via backend `POST /api/v1/runs`
- Run list retrieval via `GET /api/v1/runs`
- Run detail retrieval via `GET /api/v1/runs/{run_id}`
- Run cancellation via `POST /api/v1/runs/{run_id}/cancel`
- UI states for loading, empty list, form validation, and backend envelope errors
