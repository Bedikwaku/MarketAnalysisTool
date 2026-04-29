---
severity: MEDIUM
status: open
related_pages: [/runs, /demo, /comparison, /tearsheet]
---

# QA-003: Comprehensive Error State Handling Across All Pages

## Summary

All frontend pages (Runs Workflow, Demo Mode, Comparison, Tearsheet) have error handling in place, but need comprehensive testing and validation of error states that can occur when:
1. Backend is unreachable (network_error)
2. Backend API returns errors (http_error, all_symbols_failed, etc.)
3. Form validation fails
4. Data loading takes too long

## Scope

Pages to test:
- `/runs` — Runs Workflow (Create Run, View Status, Cancel Run)
- `/demo` — Demo Mode (Market Data Chart)
- `/comparison` — Run Comparison (Tearsheet Metrics)
- `/tearsheet` — Run Tearsheet Details

## Error Scenarios to Validate

### Network Errors
- **What it is:** Backend at http://localhost:8000 is unreachable
- **Current behavior:** Shows `network_error: Failed to reach backend at http://localhost:8000. Failed to fetch`
- **Pages affected:** All 4 pages
- **Test:** Kill backend process, load page, verify error displays

### API Errors
- **What it is:** Backend responds with error codes (e.g., 404, 500, all_symbols_failed)
- **Current behavior:** Shows error code and message (e.g., `all_symbols_failed: No symbols could be served`)
- **Pages affected:** All 4 pages
- **Test:** Mock API to return errors, verify each page displays them

### Form Validation Errors (Runs page only)
- **What it is:** User submits form with invalid data (missing project, non-integer seed)
- **Current behavior:** Shows form validation error box
- **Pages affected:** /runs
- **Test:** Submit form without selecting project/strategy, enter non-numeric seed

### Loading State
- **What it is:** API request is in flight
- **Current behavior:** Shows loading spinner or "Loading..." text
- **Pages affected:** All 4 pages
- **Test:** Verify loading state appears while waiting for response, then disappears when data arrives

### Empty State
- **What it is:** No data returned from API
- **Current behavior:** Shows `AsyncState` component with empty message or muted text
- **Pages affected:** All 4 pages
- **Test:** Mock API to return empty lists/objects

## Acceptance Criteria

- [ ] Each page displays error states clearly and consistently
- [ ] Network errors are handled gracefully without crashing
- [ ] Form validation errors prevent submission with missing/invalid data
- [ ] Loading states are shown while requests are in flight
- [ ] Empty states are shown when no data is returned
- [ ] Error messages are user-friendly and actionable
- [ ] Tests can mock network failures and API errors deterministically
- [ ] Integration tests cover live backend responses while the backend is running
- [ ] Integration tests cover backend-unreachable behavior for each page

## Related Components

- `AsyncState.tsx` — Generic loading/error display component
- `RunsWorkflowRoute.tsx` — Has form validation and error handling
- `DemoModeRoute.tsx` — Has market data error handling
- `ComparisonRoute.tsx` — Has comparison data error handling
- `TearsheetRoute.tsx` — Has tearsheet data error handling

## Test Plan

1. **Unit**: Mock API errors in each route test
2. **Integration**: Start backend, start frontend dev server, and exercise each page against live API responses
3. **Integration**: Verify backend-running success paths and backend-unreachable failure paths for `/runs`, `/demo`, `/comparison`, and `/tearsheet`
4. **E2E**: Run browser-driver tests with network mocking

## Recommendation

Create sub-tickets for each page + error type combination to track coverage systematically. This is a foundational quality gate for the platform.
