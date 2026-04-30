# Architecture Note: Runs Rule Builder and Run Parameters Feasibility

Status: Draft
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
