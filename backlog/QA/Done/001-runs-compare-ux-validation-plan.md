# QA Task 001: Runs and Compare UX Validation Plan

Status: Done
Date: 2026-04-30
Owner: QA

## 1. Test plan summary

Coverage scope:

- In scope: /runs workflow form validation, run launch/cancel lifecycle UX, /compare metrics render and empty/error states, measurable click-count checks for primary actions, accessibility labels and keyboard navigation checks.
- Out of scope: server-side payload contract fields not exposed in current frontend model.

Risk level:

- High for run launch and compare correctness-sensitive display.

Test types:

- Component/integration tests (Vitest + Testing Library).
- Manual UX checklist for click counts and keyboard traversal.

State matrix (implemented/validated):

- Empty:
  - /runs shows No runs yet.
  - /compare shows At least two runs are required for comparison.
- Loading:
  - Async loading states render through shared AsyncState component.
- Error:
  - Backend/network failures render API envelope error text.
- Success:
  - Create -> monitor -> cancel run flow.
  - Compare displays left/right statuses and metric table.

Click-count validation steps:

- Create run from defaults: 1 selector action (strategy, when project preselected) + 1 submit click.
- Cancel selected run: 1 click.
- Compare two runs: 2 dropdown selections when defaults are not desired.

Accessibility checklist:

- Project selector is labeled.
- Strategy selector is labeled.
- Dataset version input is labeled.
- Seed input is labeled.
- Demo and compare routes preserve semantic headings and readable status/error text.

Sprint 2 QA sign-off criteria:

- All runs and compare tests pass locally and in CI.
- No blocking regression in empty/loading/error/success states.
- Required labels and primary user actions remain discoverable and keyboard reachable.

## 2. Implemented tests (file list)

- src/frontend/tests/runs-workflow.test.tsx
  - Added dataset version required validation assertion.
  - Added seed integer validation assertion.
  - Added accessibility label checks for primary controls.
- src/frontend/tests/comparison-metrics.test.tsx
  - Added volatility and max drawdown metric rendering checks.
  - Added compare empty-state check for <2 runs.

## 3. Execution evidence (commands + key results)

Changed suites:

- runTests on comparison/runs/demo suites -> passed 24, failed 0.

Broader regression:

- runTests on full frontend tests set -> passed 103, failed 0.

## 4. Risks not covered

- Automated keyboard-only traversal order is not yet asserted end-to-end.
- Visual style guideline checks (fonts/icons) remain manual and should be included in release UAT.

## 5. Recommendation

Pass with risk.
