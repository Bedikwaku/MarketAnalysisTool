---
title: UX Rule-Builder Field List Confirmation
date: 2026-04-30
owner: UX Researcher
status: CONFIRMED
---

Summary
-------
This document confirms the field list and semantics for the Rule Builder UI used by Demo mode and Run creation flows. This file serves as the UX approval artifact referenced by the CTO task that was previously blocked pending field confirmation.

Confirmed Fields
----------------
- `target`: Symbol selector (single or portfolio). Example values: `AAPL`, `SPY`.
- `price_field`: Price series to use — `close` | `open` | `high` | `low` | `adj_close`.
- `indicator`: Indicator or derived series name (e.g., `sma`, `ema`, `rsi`, `log_returns`).
- `lookback`: Integer window length for the indicator (days).
- `operator`: Comparison operator — `>`, `<`, `>=`, `<=`, `crosses_above`, `crosses_below`.
- `threshold`: Numeric threshold or reference (can be literal number or another indicator reference).
- `aggregation`: Aggregation method for multi-symbol inputs — `per_symbol` | `portfolio`.
- `quantity`: Number of shares/contracts to trade (can be `percent_of_portfolio` or fixed integer).
- `order_type`: `market` | `limit` (Demo mode will simulate `market` if `limit` not supported).
- `time_in_force`: `day` | `gtc` (best-effort; Demo uses `day`).
- `stop_loss`: Optional numeric stop-loss level (price or percent).
- `take_profit`: Optional numeric take-profit level (price or percent).
- `side`: `buy` | `sell` | `both` — which side the rule applies to.
- `enabled`: boolean flag to enable/disable the rule.

Notes and UX Decisions
----------------------
- `indicator` may accept parameterized input, e.g., `sma(20)`; parsing rules will be defined in the API contract if needed.
- For Demo mode, supported `price_field` will be restricted to `close` and `adj_close` initially.
- `quantity` supports a `percent_of_portfolio` shorthand that the backend will normalize into an absolute quantity for simulation.

Acceptance Criteria
-------------------
1. The frontend exposes these fields in the Rule Builder UI with appropriate validation.
2. The backend schema accepts the same field names and semantics (or provides a documented translation layer).
3. UX provides example presets: `Simple SMA Crossover`, `RSI Oversold Buy`, `Log-Returns Momentum`.

Follow-up
---------
- CTO: proceed with schema implementation and mapping (CTO task 024). Link: backlog/CTO/ToDo/024-commit-task-implement-demo-market-schemas.md
- QA: add tests to validate UI-to-API mapping for rule creation.

Confirmed-by: UX Researcher — 2026-04-30
