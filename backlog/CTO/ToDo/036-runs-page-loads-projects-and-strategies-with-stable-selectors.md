# Story 036: Runs Page Loads Projects And Strategies With Stable Selectors

Status: ToDo

## Goal

Let a user open `/runs`, see existing projects, see the strategies for the selected project, and understand what is currently selected.

## User Flow

1. Open `/runs`.
2. The page shows a loading state while projects and runs are fetched.
3. When projects arrive, the first project is auto-selected if nothing is selected yet.
4. When the selected project changes, the strategies list refreshes.
5. The selector state is visible and unambiguous.
6. If the project list is empty, the page shows a create-project call to action instead of leaving the selector unusable.
7. If the strategy list is empty for the selected project, the page shows a create-strategy call to action.

## Scope

- Render project and strategy selectors on the page.
- Auto-select the first available project on initial load.
- Refresh strategies whenever the selected project changes.
- Keep selector state stable across rerenders.

## Interactive Ids

- `runs-page`
- `runs-project-select`
- `runs-project-option-<projectId>`
- `runs-project-loading`
- `runs-strategy-select`
- `runs-strategy-option-<strategyId>`
- `runs-strategy-loading`
- `runs-global-error`

## Acceptance Criteria

- When the user opens `/runs`, they see `runs-project-loading` and `runs-run-loading` until the first data fetch completes.
- When the user clicks `runs-project-select` and chooses `runs-project-option-<projectId>`, the strategy list refreshes for that project.
- When the selected project changes, the previous strategy selection is cleared if it does not belong to the new project.
- If the backend returns no projects, the page shows the project empty-state CTA and the user can click `runs-project-new-button`.
- If the backend returns no strategies for the selected project, the page shows the strategy empty-state CTA and the user can click `runs-strategy-new-button` only after a project is selected.
- Any fetch failure is rendered in `runs-global-error` with the request id when available.

## Testing Requirements

- Unit tests must cover the selector state transitions one behavior at a time.
- Integration tests must mock the project and strategy APIs and confirm the golden-path refresh behavior when the selected project changes.
- Browser-driver tests must verify the exact click path: open `/runs`, wait for loading to clear, click a project option, and observe the matching strategy options.
- QA reviews the tests and verifies that the selector ids are stable and that the tests assert the intended state transitions.
