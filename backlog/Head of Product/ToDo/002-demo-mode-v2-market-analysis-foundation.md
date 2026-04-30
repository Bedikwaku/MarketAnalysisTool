# Task: Demo Mode V2 - Market Analysis Foundation

## Owner

Head of Product

## Objective

Ship high-value Demo mode improvements requested by users: larger chart, volume panel below chart, log returns view, and clearer market context including options pricing feasibility.

## Problem Statement

Users find Demo mode understandable but limited for analysis. They specifically requested:

- larger graph area
- volume displayed below price graph
- log returns view
- options pricing information context

## Scope (MVP)

- Increase primary chart real estate on desktop and preserve mobile readability.
- Add synchronized lower panel for volume when supported for selected symbols.
- Add display mode toggle: price vs log returns.
- Add inline data-availability indicators when volume or options data is missing.
- Define options pricing scope decision:
  - MVP-A: show "options not available in Demo" with rationale.
  - MVP-B: add delayed options summary for eligible symbols only.

## Out of Scope (This Ticket)

- Full options chain analytics
- Greeks surface and scenario analysis
- Multi-timeframe intraday backtest simulation

## Dependencies

- CTO: backend contract extension for returns mode and optional volume alignment metadata.
- QA: regression suite for chart state transitions and fallback states.

## Acceptance Criteria

- Users can toggle between price and log returns without route reload.
- Volume panel renders below main chart for symbols with volume data.
- Missing-data states are explicit and non-blocking.
- Chart area uses at least 60 percent of desktop above-the-fold content width.

## Success Metrics

- Increase Demo mode session depth (control interactions per session) by 25 percent.
- Reduce "Demo feels limited" feedback tag by 40 percent within two releases.
- At least 70 percent of pilot users can correctly interpret returns toggle behavior.

## Suggested Release Window

- Sprint 2 to Sprint 3
