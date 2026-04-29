# Story 037: Runs Page Create Project Modal

Status: ToDo

## Goal

Allow a user to create a new project from the `/runs` page without navigating away.

## User Flow

1. Click `runs-project-new-button` or the create-first-project CTA.
2. A modal opens and traps focus.
3. The user enters a project name and optional description.
4. The user clicks save.
5. While the request is in flight, the modal shows a loading state and disables repeated submission.
6. On success, the modal closes and the new project becomes selected.
7. The project selector updates to the newly created project and the strategy selector refreshes for that project.

## Scope

- Add a modal for project creation.
- Validate the name field before submit.
- Show inline and form-level errors.
- Refresh the project list on success.

## Interactive Ids

- `runs-project-new-button`
- `runs-project-modal`
- `runs-project-name-input`
- `runs-project-description-input`
- `runs-project-save-button`
- `runs-project-cancel-button`
- `runs-project-form-error`
- `runs-toast-region`

## Acceptance Criteria

- Clicking `runs-project-new-button` opens `runs-project-modal` and focuses `runs-project-name-input`.
- Clicking `runs-project-cancel-button` closes the modal without creating a project.
- Clicking `runs-project-save-button` with an empty or blank name keeps the modal open and shows `runs-project-form-error`.
- Clicking `runs-project-save-button` with valid input shows the saving state, disables the save button, and prevents duplicate submits.
- On success, the modal closes, the project list refreshes, and `runs-project-select` shows the new project as selected.
- After success, the page shows a non-blocking toast in `runs-toast-region`.
- If the backend rejects the request, the modal stays open and the error message remains visible until the user edits the form or cancels.

## Testing Requirements

- Unit tests must verify one modal behavior per test: open, close, validation, loading state, success, and failure.
- Integration tests must mock the project-create request and confirm the modal closes, the project list refreshes, and the selector updates on success.
- Browser-driver tests must click `runs-project-new-button`, enter a name, click save, and confirm the new project appears in `runs-project-select`.
- QA reviews the tests to confirm they target the modal by id and do not rely on text-only selectors.
