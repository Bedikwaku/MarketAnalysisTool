# Task: Define Purpose of Non-Demo Workflow Screens

## Owner

Head of Product

## Objective

Resolve user confusion by defining the intended user journey and business value for non-demo routes (`/runs`, `/compare`, `/tearsheet/:runId`) before adding in-app tutorials.

## Problem Statement

Users understand Demo mode but report that non-demo screens feel disconnected and unclear. Current UI allows creating projects/strategies and running workflows, but users do not understand why they should use these screens or how they connect to strategy creation.

## Scope

- Map current non-demo routes to explicit jobs-to-be-done.
- Identify gaps between current capabilities and expected strategy authoring workflow.
- Decide one of two product directions for next release train:
  - Direction A: Keep non-demo screens as "run operations" tooling for predefined backend strategies.
  - Direction B: Evolve non-demo screens into end-to-end strategy design + test workflow.
- Define route-level purpose statements and entry criteria for each screen.

## Discovery Inputs Required

- 5 to 8 user interviews focused on confusion moments in `/runs`, `/compare`, `/tearsheet/:runId`.
- Funnel telemetry for route entry, drop-off, and successful run completion.
- Support/feedback tags related to strategy setup confusion.

## Deliverables

- Product decision memo: route purpose, target user, and value promise per non-demo page.
- Updated workflow diagram: from strategy intent to run to comparison to tearsheet.
- Prioritized gap list with recommended MVP cuts.

## Acceptance Criteria

- Each non-demo route has a one-sentence purpose statement approved by Product + UX + CTO.
- A single "happy path" flow is documented and testable end-to-end.
- Tutorial/tooltip work is blocked until this task is marked complete.

## Success Metrics

- Reduce non-demo bounce rate by 30 percent from baseline.
- Increase run-creation completion rate by 20 percent from baseline.
- At least 80 percent of pilot users can explain when to use each non-demo screen.

## Risks

- If route purpose remains ambiguous, tutorial investment will increase confusion rather than reduce it.

## Suggested Release Window

- Sprint 1 (bi-weekly cadence)
