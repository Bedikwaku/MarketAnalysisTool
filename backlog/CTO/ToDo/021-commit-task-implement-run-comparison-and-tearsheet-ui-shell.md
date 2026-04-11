# Commit Task 021: Implement Run Comparison and Tearsheet UI Shell

Status: ToDo

## Goal

Start side-by-side research analysis UX by delivering comparison and tearsheet shell views connected to current backend capabilities.

## Code To Write

- Build run comparison screen in src/frontend:
  - select two runs and display key metrics side by side
- Build tearsheet screen shell integrated with backend payload:
  - fetch and render response from GET /api/v1/runs/{run_id}/tearsheet
- Add reusable metric cards and table components for research output display.
- Add tests:
  - component tests for comparison metric rendering
  - integration test for tearsheet retrieval and empty-state handling
- Update docs:
  - src/frontend/README.md
  - technical documents/backend/api.md if this task changes internal API contracts

## Acceptance Criteria

- Users can compare two runs and view key summary metrics in one screen.
- Tearsheet screen renders current backend payload safely, including placeholder fields.
- Comparison and tearsheet views handle loading, missing runs, and error envelopes.
- Frontend tests validate metric rendering and error-state behavior.
- Internal API documentation is updated in the same change set for any contract changes.
- If any external API contract is introduced during this task, explicit user approval is required before implementation.
