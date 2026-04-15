# System Validation Test Plan

## Purpose

Define the required tests to validate a web app-first backtesting platform for equities, bonds, and futures with paper-trading handoff.

## Scope

- Data abstraction and normalization across free providers
- Deterministic event-driven backtest engine
- Execution realism and transaction cost modeling
- Portfolio and risk controls
- Validation guardrails (walk-forward, leakage checks)
- Web app workflows
- Paper-trading bridge and drift detection

## Test Strategy

Use a layered pyramid:

- Unit tests for deterministic core logic and calculation correctness
- Integration tests for service boundaries and provider adapters
- End-to-end tests for user journeys
- Non-functional tests for performance, security, and reliability

## Environments

- Local deterministic environment with fixture datasets
- CI environment with mocked provider APIs and replay cassettes
- Staging environment with real free providers and synthetic paper accounts

## Required Test Suites

### 1. Data Ingestion and Normalization

- Test provider adapter schema mapping for each source.
- Test retries, fallback, and failover ordering.
- Test deduplication and late-arriving record handling.
- Test corporate actions adjustments and back-adjustment consistency.
- Test timezone/session normalization across exchanges.
- Test futures rollover logic and contract chain continuity.
- Test bond instrument metadata parsing and coupon schedule handling.

Pass criteria:

- No schema validation failures on golden fixtures.
- Cross-provider normalized output equivalence within tolerance.
- Rollovers and adjustments reproduce expected benchmark snapshots.

### 2. Deterministic Backtest Engine

- Test deterministic replay using same config, seed, and dataset version.
- Test event ordering for bars, signals, orders, fills, and portfolio updates.
- Test order lifecycle transitions (new, partially filled, filled, canceled, rejected).
- Test cash, PnL, and position accounting invariants after each event.
- Test behavior under empty/missing bars and halted sessions.

Pass criteria:

- Re-running identical input yields identical run hash and metrics.
- Portfolio accounting invariants hold at every step.

### 3. Execution Realism and Cost Model

- Test slippage functions for volatility and participation-rate scenarios.
- Test spread, commissions, and fee schedules by asset class.
- Test latency model impact on fill price and missed fill outcomes.
- Test partial-fill behavior against order size and volume constraints.
- Test edge scenarios: gap opens, limit locks, and low-liquidity intervals.

Pass criteria:

- Fill and cost outputs match calibrated fixture expectations.
- Outlier scenarios fail gracefully without accounting corruption.

### 4. Portfolio and Risk Constraints

- Test position sizing modes (fixed, volatility-targeted, risk-budget).
- Test leverage, exposure, concentration, and turnover constraints.
- Test pre-trade and post-trade risk checks.
- Test portfolio aggregation across multi-asset strategies.

Pass criteria:

- Constraint breaches are blocked or flagged according to policy.
- Exposure and leverage calculations match independent control calculations.

### 5. Validation Guardrails

- Test walk-forward window generation and training/test segmentation.
- Test regime split assignment and metric aggregation.
- Test leakage detection for look-ahead features.
- Test overfitting diagnostics for parameter instability.

Pass criteria:

- Validation outputs are reproducible and segmentation is leakage-safe.
- Leakage tests fail when intentional look-ahead fixtures are injected.

### 6. Web App Functionality

- Test strategy creation, run launch, status updates, and cancel flow.
- Test run comparison views and metric consistency with backend values.
- Test tear sheet rendering for empty, partial, and complete datasets.
- Test permission boundaries for project-scoped resources.

Pass criteria:

- Core user flows complete without client or server errors.
- Displayed metrics match API payloads exactly.

### 7. Paper-Trading Bridge

- Test strategy-to-paper handoff payload integrity.
- Test portfolio state sync between simulation and paper account.
- Test backtest-paper drift computation and alert thresholds.
- Test delayed/missing market data impact on drift reporting.

Pass criteria:

- Paper state transitions match expected strategy intent.
- Drift alerts trigger only when threshold logic is breached.

### 8. Performance and Scalability

- Test single-strategy runtime benchmarks by asset universe size.
- Test concurrent run scheduling and queue latency.
- Test cache effectiveness for repeated dataset slices.
- Test API latency under expected team usage load.

Pass criteria:

- Runtime and API latency stay within defined sprint SLAs.
- Queue starvation and deadlock conditions are absent.

### 9. Reliability and Recovery

- Test job retry, idempotent re-submit, and resume-after-failure.
- Test provider outage scenarios and graceful degradation.
- Test checkpoint restore for long-running backtests.

Pass criteria:

- Failures are recoverable without data corruption.
- Error states are observable and actionable.

### 10. Security and Compliance Baseline

- Test authentication and token expiry behavior.
- Test authorization checks for cross-project access attempts.
- Test audit logging for run creation, config changes, and approvals.
- Test input validation for malformed strategy parameters.

Pass criteria:

- Unauthorized access attempts are blocked and logged.
- Security tests pass with no critical findings.

## Cross-Cutting Validation Rules

- Every run must include immutable run metadata: strategy version, dataset version, config hash, and seed.
- Every material metric must have at least one deterministic golden test.
- Every defect in production or paper must result in a regression test before close.

## Sprint 2 CI Quality Gates

- Backend CI must run lint, type checks, and test suites with `--cov-fail-under=100`.
- Backend integration suites must include persisted dataset, validation, paper, and replay metadata flows.
- Error envelope and request ID regression tests are required for all newly stateful routes.
- Frontend CI must run lint and test commands on every change under `src/frontend`.
- Workflow status checks `backend`, `frontend`, and `quality-gate` must all pass before merge.

## Sprint 2 Critical Path Regression Suites

- `tests/integration/test_dataset_validation_paper_flow.py`
- `tests/integration/test_error_contract_regressions.py`
- `tests/integration/test_run_replay_metadata.py`
- `tests/integration/test_paper_persistence.py`
- `tests/integration/test_validation_persistence.py`
- `tests/integration/test_datasets_persistence.py`

## Demo Mode MVP Validation Checks

- Route access: `/demo` is reachable without login/auth prompts.
- Empty start: chart area starts empty until user explicitly selects assets.
- Multi-select overlay: selecting 2+ assets renders all selected series in one chart.
- Control immediacy: changing field (`Open`/`Close`/`Volume`) updates chart without apply action.
- Global range presets: switching `1M`, `3M`, `6M`, `1Y`, `3Y`, `5Y`, `ALL` updates all selected symbols.
- Legend toggles: clicking a legend item hides/shows only that series.
- Partial-data tolerance: when one symbol cannot serve requested field, UI still renders available series and shows warning.
- Demo recency guard: stale series warnings surface when latest point lag exceeds 31 days.
- Performance target checks in demo environment:
  - initial load to interactive controls <= 20 seconds
  - update after control or selection change <= 10 seconds

## Release Exit Criteria

- 100% pass on critical-path suites (Data, Engine, Cost, Risk, Paper Bridge).
- No Sev-1 or Sev-2 defects open.
- Determinism suite pass rate is 100% for two consecutive release candidates.
- Performance regression less than 10% vs last stable release.

## Suggested Test Ownership

- Platform backend: Data, Engine, Cost, Risk, Reliability
- Frontend: Web app flows and visual regression
- Product/QA: Validation guardrails and end-to-end acceptance
- HoP sign-off: release checklist completion and KPI thresholds
