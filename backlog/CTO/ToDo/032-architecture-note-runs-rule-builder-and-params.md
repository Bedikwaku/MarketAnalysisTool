# Architecture Note: Runs Rule Builder and Run Parameters Feasibility

Status: In Progress
Date: 2026-04-30
Owner: CTO

## Objective

Assess backend feasibility for the Runs workflow as the primary strategy design surface, including rule definition, run parameters, and comparison metrics availability.

## Scope

- Confirm data model for rule definitions (entry/exit conditions, sizing, fees).
- Determine required changes to `POST /api/v1/runs` payload and validation.
- Identify any new endpoints for rule set persistence and reuse.
- Confirm which comparison metrics are already produced and which require new computation.
- Provide estimates and sequencing recommendations.

## Key Questions

- How should rule definitions map to existing strategy models?
- Can run parameters be persisted per run without mutating strategy history?
- What metrics are available today vs. needed (return, volatility, max drawdown)?

## Deliverables

- Feasibility summary and recommended approach (reuse vs. new schema).
- API changes and validation requirements.
- Sequencing plan with dependencies and risks.
- Estimated effort and complexity rating.

## Acceptance Criteria

- Clear decision on data model and API payload changes.
- Identified gap list for missing metrics or computations.
- CTO sign-off on scope for Sprint 2 implementation.

## Current State Snapshot

- `POST /api/v1/runs` accepts `project_id`, `strategy_id`, and free-form `config`.
- `BacktestRun` stores `config` and `metrics` as JSON blobs.
- `Strategy` only stores `name`, `description`, and optional `code`; no rule schema today.
- `tearsheet` response exposes `return_pct`, `sharpe`, and `max_drawdown_pct`.

## Initial Findings

- Rule definitions can be represented in the existing `config` blob short-term, but a structured schema is required to validate rule builders.
- Volatility is not exposed in the current tearsheet payload; compare UX requires a new metric or computed field.
- There is no dedicated persistence for rule sets; reusing `strategy.code` or adding a new strategy config field would be a contract change.

## Next Steps

1. Align on a minimal rule schema with UX based on `docs/ux/runs-compare-ux-requirements.md`.
2. Propose a validated `config` shape for run parameters and rules.
3. Identify required metric additions for compare (volatility at minimum).
4. Request explicit approval before altering API payloads or model schemas.

## Proposed Minimal Rule + Parameters Schema (Draft)

This is a draft for alignment only. Do not implement until contract approval.

```json
{
  "rules": {
    "entry": [
      { "type": "threshold", "field": "return", "operator": ">", "value": 0.02 }
    ],
    "exit": [
      {
        "type": "threshold",
        "field": "return",
        "operator": "<",
        "value": -0.01
      }
    ]
  },
  "position": {
    "sizing_mode": "percent_capital",
    "size_value": 0.2,
    "leverage": 1.0
  },
  "parameters": {
    "start_date": "YYYY-MM-DD",
    "end_date": "YYYY-MM-DD",
    "slippage_bps": 5,
    "fee_bps": 1,
    "initial_capital": 100000
  }
}
```

## Plan

1. Review existing strategy and run models to identify extension points for rule definitions.
2. Draft a minimal rule schema (entry, exit, sizing, fees) aligned to UX requirements.
3. Map run parameters to `POST /api/v1/runs` payload with validation rules.
4. Identify whether rule sets need a new persistence endpoint or can reuse strategy records.
5. Enumerate available metrics and gaps for compare (return, volatility, max drawdown).
6. Produce a sequencing recommendation for Sprint 2 with risk notes.

## Assistance Needed

- UX: confirm rule builder field list and copy from `docs/ux/runs-compare-ux-requirements.md`.
- QA: define validation and regression tests for run parameter errors and compare metric gaps.
