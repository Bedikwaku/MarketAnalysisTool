# QA Task 002: Demo Market Series E2E Validation

Status: Done
Date: 2026-04-30
Owner: QA

## 1. Test plan summary

Coverage scope:

- In scope: Demo Mode multi-symbol rendering flow, warning and error state behavior, selector stability with id-based locators, request contract checks for market series endpoint usage.
- Out of scope: live-provider latency/performance variance outside deterministic test fixtures.

Risk level:

- Medium to high due to user-critical chart workflow and warning/error semantics.

Test types:

- Browser-driver style UI flow tests (Testing Library route-level flow with deterministic API mocking).
- Integration-style API contract assertions from frontend request path.

Validated scenarios:

- Multi-symbol success renders chart and legend.
- Partial success renders warnings without blocking chart.
- All-symbols-failed renders user-visible error state and suppresses chart.
- Stable selectors based on demo-market id attributes are used.

## 2. Implemented tests (file list)

- src/frontend/tests/demo-mode.e2e-comprehensive.test.tsx
- src/frontend/tests/demo-mode.browser-flow.test.tsx

These suites already provided required coverage and were revalidated as part of this QA cycle.

## 3. Execution evidence (commands + key results)

Changed suites:

- runTests on demo/runs/compare target set -> passed 24, failed 0.

Broader regression:

- runTests on full frontend tests set -> passed 103, failed 0.

## 4. Risks not covered

- True browser-engine variance (for example, Chromium vs WebKit) is not currently part of this suite.
- CI flakiness risk from environment-level rendering differences is mitigated by deterministic mocks but not eliminated.

## 5. Recommendation

Pass.
