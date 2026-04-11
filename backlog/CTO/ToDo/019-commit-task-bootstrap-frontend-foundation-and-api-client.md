# Commit Task 019: Bootstrap Frontend Foundation and API Client

Status: ToDo

## Goal

Create the initial frontend foundation for the web app-first research workflow, including project structure, routing, and backend API client integration.

## Code To Write

- Initialize frontend app foundation in src/frontend:
  - framework setup, TypeScript, linting, and shared layout shell
- Add API client and domain adapters for internal backend routes:
  - health, projects, strategies, runs, datasets, validation, paper
- Add app-level error and loading patterns consistent with backend envelope contracts.
- Add tests:
  - frontend unit tests for API client envelope parsing and error handling
  - frontend smoke test for app shell render
- Update docs:
  - src/frontend/README.md

## Acceptance Criteria

- Frontend app starts locally and can reach configured backend base URL.
- API client correctly handles success and error envelope shapes for internal APIs.
- Shared app shell, navigation, and run workflow entry route are implemented.
- Frontend README documents setup, run, and test commands.
- If any external API contract is introduced during this task, explicit user approval is required before implementation; internal API work proceeds without approval.
