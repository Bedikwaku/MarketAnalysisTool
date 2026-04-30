# Task: Define Purpose of Non-Demo Workflow Screens

## Owner

Head of Product

## Objective

Resolve user confusion by defining the intended user journey and business value for non-demo routes (`/runs`, `/compare`, `/tearsheet/:runId`) before adding in-app tutorials.

## Problem Statement

Users understand Demo mode but report that non-demo screens feel disconnected and unclear. Current UI allows creating projects/strategies and running workflows, but users do not understand why they should use these screens or how they connect to strategy creation.

## Scope

- Map current non-demo routes to explicit jobs-to-be-done for full strategy design workflows.
- Clarify `/runs` as the primary surface for strategy rule definition and run parameter setup (start/end date, slippage, fees, etc.).
- Clarify `/compare` as the surface for comparing performance, volatility, and max drawdown across strategies.
- Define route-level purpose statements and entry criteria for each screen, aligned to the full workflow intent.

## Discovery Inputs Required

- Current user feedback and internal notes documenting confusion and expected workflows.
- Fast review of existing route UX and backend capabilities to ground the scope.
- Optional telemetry snapshot if available without delaying delivery.

## Deliverables

- Product decision memo: route purpose, target user, and value promise per non-demo page.
- Updated workflow diagram: from strategy intent to run to comparison to tearsheet.
- Prioritized gap list with recommended MVP cuts.

## Acceptance Criteria

- Each non-demo route has a one-sentence purpose statement approved by Product + UX + CTO, aligned to full strategy design workflows.
- `/runs` purpose statement explicitly includes rule definition and run parameter configuration.
- `/compare` purpose statement explicitly includes comparison of performance, volatility, and max drawdown.
- A single "happy path" flow is documented and testable end-to-end without new interviews.

## Success Metrics

- Reduce non-demo bounce rate by 30 percent from baseline.
- Increase run-creation completion rate by 20 percent from baseline.
- At least 80 percent of pilot users can explain when to use each non-demo screen.

## Risks

- If route purpose remains ambiguous, tutorial investment will increase confusion rather than reduce it.

## Suggested Release Window

- Sprint 1 (bi-weekly cadence)
