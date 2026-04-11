# Commit Task 020: Implement Runs Workflow UI (Create, Monitor, Cancel)

Status: ToDo

## Goal

Deliver the first usable Web App Research UX flow for creating runs, monitoring run status, and canceling in-flight runs.

## Code To Write

- Build run workflow screens in src/frontend:
  - run creation form with project and strategy selectors
  - run status list and run detail view
  - cancel action for eligible run states
- Integrate with internal backend routes:
  - POST /api/v1/runs
  - GET /api/v1/runs/{run_id}
  - GET /api/v1/runs (from Task 017)
  - POST /api/v1/runs/{run_id}/cancel
- Implement UX states:
  - loading, empty, validation error, and backend error envelope displays
- Add tests:
  - component tests for form validation and state transitions
  - integration test for create -> monitor -> cancel flow
- Update docs:
  - src/frontend/README.md
  - technical documents/backend/api.md if this task changes internal API contracts

## Acceptance Criteria

- Users can create a run from the UI and see the new run in list/detail views.
- Run status list refresh and detail navigation work for multiple runs.
- Cancel action is available only for allowed statuses and surfaces invalid transition errors correctly.
- UI behavior for envelope errors is consistent and test covered.
- Internal API documentation is updated in the same change set for any contract changes.
- If any external API contract is introduced during this task, explicit user approval is required before implementation.
