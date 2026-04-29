# Story 040: Runs Page Loading, Error, Empty States, And Test Id Contract

Status: ToDo

## Goal

Define the non-happy-path UX for the `/runs` page and lock the selector contract used by browser-driver tests.

## User Flow

1. The page shows loading indicators during fetches.
2. Empty project or strategy states show a helpful CTA instead of a broken form.
3. API failures show a readable message plus request id when available.
4. Retry actions are available for recoverable failures.
5. Every interactive element exposes a stable id for browser automation.
6. Loading, empty, error, retry, and success states remain visible and testable through deterministic ids.

## Scope

- Loading states for initial page load, project refresh, strategy refresh, run list refresh, and run detail refresh.
- Empty-state copy for missing projects and missing strategies.
- Global error banner for backend/network failures.
- Toast region for non-blocking success feedback.
- Stable id contract for all clickable and typeable elements on the page.

## Interactive Ids

- `runs-global-error`
- `runs-project-loading`
- `runs-strategy-loading`
- `runs-run-loading`
- `runs-toast-region`
- `runs-project-new-button`
- `runs-strategy-new-button`
- `runs-create-run-button`
- `runs-project-cancel-button`
- `runs-strategy-cancel-button`
- `runs-run-cancel-button`
- `runs-retry-button`

## Acceptance Criteria

- Every async fetch on `/runs` has a visible loading indicator that can be asserted through `runs-project-loading`, `runs-strategy-loading`, or `runs-run-loading`.
- Empty project and strategy states display a next-action CTA rather than leaving the user stuck.
- Error banners include readable copy and request id context when available.
- Retry actions are exposed where a recoverable failure exists and are usable by browser-driver tests.
- All interactive elements have stable ids that do not depend on display text or list order.
- No acceptance criterion depends on manual visual inspection alone; each state must be testable by id and behavior.

## Testing Requirements

- Unit tests must cover loading and empty-state rendering in isolation.
- Integration tests must mock backend failures and confirm the right banner, retry affordance, and empty-state CTA appear.
- Browser-driver tests must verify the selectors in the id contract and use them instead of text-based locators.
- QA reviews the tests to confirm the suite covers the happy path and the major failure modes, not just one rendering snapshot.
