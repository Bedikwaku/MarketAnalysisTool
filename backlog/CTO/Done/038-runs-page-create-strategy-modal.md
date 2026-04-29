# Story 038: Runs Page Create Strategy Modal

Status: ToDo

## Goal

Allow a user to create a strategy for the currently selected project from the `/runs` page.

## User Flow

1. A project is selected.
2. The user clicks `runs-strategy-new-button`.
3. The strategy modal opens and traps focus.
4. The user enters a strategy name, optional description, and optional code.
5. The user clicks save.
6. The modal shows loading feedback while the request is in flight.
7. On success, the modal closes and the new strategy is selected.
8. The strategy selector refreshes and remains scoped to the selected project.

## Scope

- Disable the create-strategy entry point until a project is selected.
- Validate strategy name before submit.
- Allow optional description and code.
- Refresh the strategy list for the current project on success.

## Interactive Ids

- `runs-strategy-new-button`
- `runs-strategy-modal`
- `runs-strategy-name-input`
- `runs-strategy-description-input`
- `runs-strategy-code-input`
- `runs-strategy-save-button`
- `runs-strategy-cancel-button`
- `runs-strategy-form-error`
- `runs-toast-region`

## Acceptance Criteria

- Clicking `runs-strategy-new-button` opens `runs-strategy-modal` only when a project is selected.
- Clicking `runs-strategy-cancel-button` closes the modal without creating a strategy.
- Clicking `runs-strategy-save-button` with a blank name keeps the modal open and shows `runs-strategy-form-error`.
- Clicking `runs-strategy-save-button` with valid input shows the saving state and disables repeated submit.
- On success, the modal closes, the strategy list refreshes, and the new strategy becomes selected in `runs-strategy-select`.
- A success toast appears in `runs-toast-region`.
- If the backend rejects the request, the modal stays open and the user’s typed values remain intact.

## Testing Requirements

- Unit tests must isolate each modal behavior and assert one thing at a time, including validation and loading transitions.
- Integration tests must mock the create-strategy API and verify the selected project context is preserved after success.
- Browser-driver tests must click `runs-strategy-new-button`, fill the modal, save it, and confirm the new option appears in `runs-strategy-select`.
- QA reviews the tests to confirm the suite checks the full golden path rather than only isolated rendering.
