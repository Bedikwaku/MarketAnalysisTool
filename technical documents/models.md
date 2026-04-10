# Models

## Core Domain Models

- Project
- Strategy
- StrategyVersion
- Dataset
- DatasetVersion
- BacktestRun
- PaperAccount
- PaperDeployment
- DriftReport

## Absolute Bare Minimum Equity Tick Price Model

This is the minimum required information for equity tick price data.

Model name

- EquityTickPriceMinimum

Required fields

- symbol: string
- ts_event_utc: string (ISO 8601 UTC timestamp)
- price: number (must be greater than 0)

Validation rules

- symbol must be uppercase and non-empty
- ts_event_utc must include timezone and be UTC
- price must be numeric and positive

Example payload

symbol: AAPL
ts_event_utc: 2026-04-10T14:30:00Z
price: 198.42

## Recommended But Optional Tick Fields

- size: number
- exchange: string
- currency: string
- condition: string
- bid: number
- ask: number

## Bare Minimum Relational Shape

Table name

- equity_ticks_min

Columns

- symbol TEXT NOT NULL
- ts_event_utc TIMESTAMPTZ NOT NULL
- price DOUBLE PRECISION NOT NULL CHECK (price > 0)

Primary key

- (symbol, ts_event_utc)
