# Task: Runs and Compare UX Requirements (Full Strategy Design Workflow)

## Owner

Head of Product

## Objective

Define clear UX requirements for `/runs` and `/compare` aligned to full strategy design workflows, so engineering and UX can implement with minimal ambiguity.

## Context

Users go to `/runs` to define buy/sell rules and set run parameters not available in Demo. They view `/compare` as a way to compare strategy performance, volatility, and max drawdown.

## UX Requirements: Runs (`/runs`)

### Purpose Statement (One Sentence)

The Runs screen is where users define strategy rules and run parameters to execute a backtest and review results.

### Core User Jobs

- Define buy/sell rules for a strategy.
- Configure run parameters (start/end date, slippage, fees, initial capital, position sizing, leverage).
- Launch a run and view status and summary results.

### Required UI Sections

1. Strategy Rule Builder
   - Rule entry and exit conditions with readable summaries.
   - Validation for malformed or incomplete rules.
   - Ability to save and reuse rule sets.

2. Run Parameters Panel
   - Date range picker (start/end).
   - Slippage toggle with default value visible.
   - Fees/commissions input with units.
   - Initial capital input with currency label.
   - Position sizing mode (fixed units or percent capital).

3. Run Execution Area
   - Primary action button to start run.
   - Clear status state (queued, running, completed, failed, canceled).
   - Run list with most recent first and visible key parameters.

4. Guidance and Validation
   - Inline hints for each required parameter.
   - Blocking validation for missing required fields.
   - Non-blocking warnings for high-risk configurations.

### Interaction Rules

- No run can be launched without valid rule set and required parameters.
- Changing parameters after a run does not mutate historical runs.
- Default parameter values must be visible and editable.

### Accessibility and Quality

- All inputs have labels and focus states.
- Keyboard navigation supports full rule creation and run initiation.
- Error and warning states are screen-reader accessible.

## UX Requirements: Compare (`/compare`)

### Purpose Statement (One Sentence)

The Compare screen allows users to compare strategy performance, volatility, and max drawdown across two or more runs.

### Core User Jobs

- Select runs for comparison by strategy or project.
- Compare key metrics side-by-side with clear labeling.
- Identify best-performing or most stable strategy.

### Required UI Sections

1. Run Selection
   - Filter by project and strategy.
   - Select at least two runs.
   - Display run metadata (strategy name, date range, status).

2. Metrics Comparison
   - Minimum metric set: total return, volatility, max drawdown, win rate, Sharpe (if available).
   - Side-by-side table with clear labels and consistent units.
   - Visual cue for best value where applicable.

3. Summary Insight
   - Short summary line highlighting which run leads on primary metrics.

### Interaction Rules

- If fewer than two runs exist, show a clear empty state with next action.
- Metrics must display even if some runs have missing fields (show N/A with explanation).

### Accessibility and Quality

- Metric tables are navigable by keyboard.
- Units and percent formats are consistent.
- Clear loading and error states for data fetch.

## Acceptance Criteria

- Runs screen provides rule definition and run parameter setup as required actions before execution.
- Compare screen supports selecting multiple runs and displays performance, volatility, and max drawdown clearly.
- Purpose statements are visible in route-level intro copy or empty states.
- UX guidance and validation reduce "what is this" confusion for new users.

## Suggested Release Window

- Sprint 2
