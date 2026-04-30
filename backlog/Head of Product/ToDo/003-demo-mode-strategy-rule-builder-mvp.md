# Task: Demo Mode V2 - Strategy Rule Builder MVP

## Owner

Head of Product

## Objective

Enable users to define simple buy/sell rules in Demo mode and simulate outcomes so the product moves from passive charting to active strategy experimentation.

## Problem Statement

Users asked to create rules for buying and selling to simulate strategies. Current Demo mode is exploratory only and does not support action rules or simulation outputs.

## Scope (MVP)

- Rule inputs:
  - entry condition (e.g., return threshold, moving-average cross)
  - exit condition
  - position sizing mode (fixed units or percent capital)
- Simulation controls:
  - initial capital
  - per-trade fee assumption
- Outputs:
  - trade markers on chart
  - simple equity curve
  - summary stats (PnL, win rate, max drawdown)

## Constraints

- Keep deterministic behavior for same inputs and dataset version.
- Restrict to long-only single-asset simulation in MVP.
- Do not merge with full non-demo backtest engine in first increment.

## Dependencies

- CTO: lightweight simulation service and deterministic config payload.
- UX: compact rule builder interaction model with guardrails.
- QA: deterministic replay tests and edge-case validation.

## Acceptance Criteria

- User can create, save, edit, and run at least one rule set in Demo mode.
- Simulation outputs render in less than 2 seconds for common date ranges.
- Rule validation prevents malformed conditions.
- Result can be replayed exactly with same inputs.

## Success Metrics

- At least 40 percent of Demo users run one simulation in-session.
- Median time-to-first-simulation under 3 minutes.
- Fewer than 5 percent of simulation attempts fail due to validation confusion.

## Suggested Release Window

- Sprint 3 to Sprint 4
