# Story 039: Runs Page Create Run And Refresh Flow

Status: ToDo

## Goal

Let a user create a run after selecting or creating a project and strategy, then refresh the run list and detail view.

## User Flow

1. The user selects a project and strategy.
2. The user fills in dataset version and seed.
3. The user clicks `runs-create-run-button`.
4. The page shows a pending state and prevents duplicate submission.
5. On success, the runs list refreshes and the new run becomes selected.
6. The run detail panel loads the new run.
7. The run detail panel shows the created run’s id, status, dataset version, and seed.

## Scope

- Keep run inputs visible on the `/runs` page.
- Validate required run inputs before submit.
- Refresh the run list after creation.
- Load the detail panel for the created run.

## Interactive Ids

- `runs-dataset-version-input`
- `runs-seed-input`
- `runs-create-run-button`
- `runs-run-list`
- `runs-run-item-<runId>`
- `runs-run-detail`
- `runs-run-loading`
- `runs-run-cancel-button`
- `runs-run-form-error`

## Acceptance Criteria

- Clicking `runs-create-run-button` submits the selected project, selected strategy, dataset version, and seed.
- The button is disabled until a project, strategy, and valid seed are present.
- Entering a non-integer seed prevents submit and shows `runs-run-form-error`.
- While the run is being created, the button shows loading state and duplicate submit is blocked.
- On success, the run list refreshes and the newly created run is selected in `runs-run-item-<runId>`.
- The run detail panel shows `runs-run-detail` with the created run information after refresh.
- If the request fails, the form error is visible and the previous selections remain intact.

## Testing Requirements

- Unit tests must cover validation, button enablement, loading state, and the error path as separate assertions.
- Integration tests must mock the run-create response and confirm the list refresh and detail reload happen on success.
- Browser-driver tests must perform the exact golden path: select a project, select a strategy, enter inputs, click create, and verify the new run appears and is selected.
- QA reviews the tests to verify they exercise the golden path end to end and that the assertions match the intended UX.
