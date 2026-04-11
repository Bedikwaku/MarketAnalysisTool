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
- `/runs` run workflow entry route (Task 020 extends this route)
- `/compare` comparison entry route (Task 021 extends this route)
