---
severity: MEDIUM
status: resolved
resolved_date: 2026-04-30
related_cto_task: none
---

# BUG-001-MEDIUM-demo-mode-loading-state-not-clearing

## Failing Test

- **File**: [src/frontend/tests/demo-mode.e2e-comprehensive.test.tsx](src/frontend/tests/demo-mode.e2e-comprehensive.test.tsx#L563)
- **Test Name**: "displays loading state during data fetch" (QA-001: Deterministic Loading and Error States)
- **Test Status**: ❌ FAILING

## Issue Description

The loading state element (`#demo-market-loading-state`) is not being removed from the DOM after the API call completes successfully. The test expects the loading indicator to disappear when data is resolved, but it remains in the document.

## Steps to Reproduce

1. Run the demo mode test suite:
   ```bash
   npm test -- tests/demo-mode.e2e-comprehensive.test.tsx -t "displays loading state during data fetch"
   ```
2. Test fails on line 618: `expect(loadingState).not.toBeInTheDocument()`

## Expected Behavior

- User clicks an asset checkbox to trigger data fetch
- Loading state appears (LOADING → ✓ VERIFIED)
- API call completes and returns data
- Loading state element is removed from DOM (FAILING)

## Actual Behavior

- Loading state remains in the DOM even after data is resolved
- `document.getElementById("demo-market-loading-state")` still finds the element

## Root Cause

(To be investigated by CTO)

- Likely causes:
  1. Component state not updating properly after async completion
  2. React re-render not flushing old state correctly
  3. Missing `useEffect` cleanup or dependency array issue in DemoModeRoute.tsx

## Impact

- ⚠️ Medium: Loading UX indicator may confuse users by persisting after data loads
- This affects the real application behavior (not just tests)
- User will see "loading..." text when chart is already displayed

## Pre-Existing Status

- This failure exists independently of recent API path fixes
- Confirmed: Test fails both with old and new API paths
- Likely introduced in recent DemoModeRoute refactoring (check git history for async/loading state changes)

## Related Files

- [src/frontend/src/routes/DemoModeRoute.tsx](src/frontend/src/routes/DemoModeRoute.tsx) - Check loading state management
- [src/frontend/tests/demo-mode.e2e-comprehensive.test.tsx#L563](src/frontend/tests/demo-mode.e2e-comprehensive.test.tsx#L563) - Failing test
