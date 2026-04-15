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
- `/compare` side-by-side run comparison with metric cards and metric table
- `/tearsheet/:runId` tearsheet shell for backend tearsheet payload rendering
- `/demo` demo-mode multi-asset market charting console

## Runs Workflow (Task 020)

The `/runs` screen currently supports:

- Project and strategy selection
- Run creation via backend `POST /api/v1/runs`
- Run list retrieval via `GET /api/v1/runs`
- Run detail retrieval via `GET /api/v1/runs/{run_id}`
- Run cancellation via `POST /api/v1/runs/{run_id}/cancel`
- UI states for loading, empty list, form validation, and backend envelope errors

## Comparison And Tearsheet (Task 021)

- Compare two runs side-by-side on status, seeds, and metric table rows.
- Open tearsheet shells for either selected run directly from comparison.
- Tearsheet route safely handles loading, missing runs, and empty summary payloads.

## Demo Mode (Task 022)

The `/demo` screen provides a desktop-first MVP market plotter with:

- Curated multi-select asset universe (Gold, US10Y, SPY, Brent, WTI, CAC 40 proxy, EURUSD, BTC)
- No default preloaded assets; user starts from empty state and selects symbols
- Global controls for field (`Open`, `Close`, `Volume`), range (`1M` to `ALL`), and chart type (`line` or `bar`)
- Instant updates when any control changes (no apply button)
- Legend click hide/show per series
- Non-blocking warning panel for partial data issues

### Demo Mode Tests

- `tests/demo-mode.controls.test.tsx`: field/range/selector control behavior
- `tests/demo-mode.integration.test.tsx`: multi-select overlay render and legend interactions
- `tests/demo-mode.browser-flow.test.tsx`: end-to-end browser flow (open route, select 2 assets, render, change range)
