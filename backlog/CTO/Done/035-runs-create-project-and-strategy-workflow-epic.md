# Epic 035: Runs Create Project And Strategy Workflow

Status: Split into story tickets

## Goal

Add an end-to-end UI flow on `/runs` that lets a user create a project, create a strategy under that project, and then create a run without leaving the page.

## Why This Exists

The current UI only supports selecting existing projects and strategies. This epic makes the workflow self-service and gives QA stable selectors for browser-driven validation.

## Delivery Rule

The assignee for each child story owns both the feature implementation and the tests for that story. Do not split tests into a follow-up task.

Required test shape:

- unit tests: one behavior per test, mock network/integration boundaries
- integration tests: exercise the composed UI flow and golden path state transitions
- browser-driver tests: use the stable ids defined below to verify the click path end to end

QA reviews the tests for correctness and completeness, then verifies the golden paths against the browser driver.

## Story Breakdown

- 036-runs-page-loads-projects-and-strategies-with-stable-selectors.md
- 037-runs-page-create-project-modal.md
- 038-runs-page-create-strategy-modal.md
- 039-runs-page-create-run-and-refresh-flow.md
- 040-runs-page-loading-error-empty-states-and-test-id-contract.md

## Shared UI ID Contract

Use stable `id` attributes for every interactive element. Dynamic collections must use predictable prefixes.

### Page and section ids

- `runs-page`
- `runs-project-section`
- `runs-strategy-section`
- `runs-run-section`
- `runs-run-list`
- `runs-run-detail`
- `runs-global-error`
- `runs-toast-region`

### Project controls

- `runs-project-select`
- `runs-project-new-button`
- `runs-project-option-<projectId>`
- `runs-project-loading`

### Project modal controls

- `runs-project-modal`
- `runs-project-name-input`
- `runs-project-description-input`
- `runs-project-save-button`
- `runs-project-cancel-button`
- `runs-project-form-error`

### Strategy controls

- `runs-strategy-select`
- `runs-strategy-new-button`
- `runs-strategy-option-<strategyId>`
- `runs-strategy-loading`

### Strategy modal controls

- `runs-strategy-modal`
- `runs-strategy-name-input`
- `runs-strategy-description-input`
- `runs-strategy-code-input`
- `runs-strategy-save-button`
- `runs-strategy-cancel-button`
- `runs-strategy-form-error`

### Run form and list controls

- `runs-dataset-version-input`
- `runs-seed-input`
- `runs-create-run-button`
- `runs-run-item-<runId>`
- `runs-run-loading`
- `runs-run-cancel-button`
- `runs-run-form-error`

## Acceptance Criteria

- Each story below has a clear user journey, loading state, and error state.
- Every interactive element that QA must click or type into has a stable id.
- Dynamic list items use deterministic ids based on entity ids.
- The page remains usable with keyboard only navigation.
- Each child story explicitly states the click path, the expected feedback, and the required tests.
