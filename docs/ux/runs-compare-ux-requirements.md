# Runs and Compare UX Requirements

## Status

Complete

## Date

2026-04-30

## Intent

Define the UX flows, IA, copy, and QA-verifiable guidelines for `/runs` and `/compare` as the primary strategy design workflow surfaces.

## User Goals

- Create buy/sell rules and configure run parameters in `/runs`.
- Launch runs and understand status and outcomes.
- Compare strategy performance, volatility, and max drawdown in `/compare`.

## Runs (`/runs`)

### Purpose Statement

The Runs screen is where users define strategy rules and run parameters to execute a backtest and review results.

### Information Architecture

- Header: page title + one-line purpose statement.
- Left: Strategy Rule Builder.
- Right: Run Parameters panel.
- Bottom: Run Execution area + Run List.
- Inline status panel: run status and validation feedback.

### Primary Flow

1. Select or create a rule set.
2. Define entry and exit conditions.
3. Configure parameters (dates, slippage, fees, capital, sizing, leverage).
4. Validate and launch run.
5. View status and summary results in run list.

### Required Inputs and Validation

- Entry condition and exit condition (required).
- Date range (start and end, required).
- Slippage toggle with numeric value (required default).
- Fees/commissions input with units (required default).
- Initial capital with currency label (required default).
- Position sizing mode (fixed units or percent capital, required).
- Leverage input (optional with default).

Blocking validation:

- Missing required fields.
- Invalid date range.
- Non-numeric or negative numeric values.

Non-blocking warnings:

- Extreme slippage or fees.
- Very short date ranges.

### Click-Count Targets

- Create rule set and launch run: 8 clicks maximum.
- Edit parameters and relaunch: 5 clicks maximum.

### Copy Deck

- Intro banner: "Build strategy rules, set parameters, and run a backtest."
- Empty rule state: "Start by adding entry and exit rules."
- Parameter help: "Use realistic slippage and fees to avoid overstated results."
- Error state: "Fix the highlighted fields before running."
- Run status labels: Queued, Running, Completed, Failed, Canceled.

### Accessibility and QA Guidelines

- All inputs have labels and visible focus states.
- Rule builder supports keyboard-only navigation.
- Errors are announced to screen readers.
- Icons include accessible labels.

## Compare (`/compare`)

### Purpose Statement

The Compare screen allows users to compare strategy performance, volatility, and max drawdown across two or more runs.

### Information Architecture

- Header: page title + one-line purpose statement.
- Filters: project and strategy selectors.
- Run selection list with metadata.
- Metrics table with side-by-side values.
- Summary insight line.

### Primary Flow

1. Filter runs by project or strategy.
2. Select at least two runs.
3. Review metrics table and summary insight.
4. Adjust selections to compare alternatives.

### Required Metrics

Minimum set:

- Total return
- Volatility
- Max drawdown
- Win rate
- Sharpe ratio (if available)

Display rules:

- Use consistent units and percent formatting.
- Show N/A with short explanation for missing values.

### Click-Count Targets

- Select two runs and view comparison: 4 clicks maximum.
- Change comparison set: 2 clicks maximum.

### Copy Deck

- Intro banner: "Compare strategy performance and risk across runs."
- Empty state (no runs): "Create at least two runs to compare."
- Empty state (filters too narrow): "No runs match your filters."
- Metric hint: "Lower drawdown indicates less downside risk."

### Accessibility and QA Guidelines

- Metric tables are keyboard-navigable.
- Column headers are announced to screen readers.
- Loading and error states are explicit and accessible.

## QA Verification Checklist (Front Page)

- Fonts match UX guideline baseline.
- Icons use consistent style and include labels.
- Click-count targets met for primary tasks.
- Focus order is logical and visible.
- Empty, loading, and error states match copy deck.

## Open Items

- Confirm which metrics are available from backend.
- Confirm rule definition payload format with CTO.
