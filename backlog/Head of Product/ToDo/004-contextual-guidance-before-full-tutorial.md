# Task: Contextual Guidance Plan Before Full In-App Tutorial

## Owner

Head of Product

## Objective

Deliver immediate clarity improvements via contextual guidance (tooltips/help icons/empty-state copy) before committing to a full in-app tutorial.

## Problem Statement

Users requested an in-app tutorial, but current non-demo workflow purpose is not finalized. Building a full tutorial now risks codifying unclear flows.

## Scope

Phase 1 (after route-purpose decision):

- Add hover help icons on key controls with concise "why this matters" copy.
- Add route-level intro banners explaining when to use each screen.
- Add empty-state guidance with a clear next action.

Phase 2 (optional):

- Decide if guided walkthrough is still needed after Phase 1 telemetry.

## Dependencies

- Must follow completion of task: 001-product-discovery-define-non-demo-workflow-purpose.
- UX content support for microcopy.
- QA coverage for tooltip visibility, accessibility labels, and keyboard navigation.

## Acceptance Criteria

- Every primary action on `/runs`, `/compare`, and `/demo` has context copy available by hover/focus.
- New users can complete one intended workflow without external docs in usability sessions.
- Accessibility checks pass for tooltip focus and screen-reader labels.

## Success Metrics

- Reduce "I do not know what to do next" feedback by 50 percent.
- Improve first-session task completion by 25 percent.
- If metrics do not improve, trigger full in-app tutorial epic.

## Suggested Release Window

- Sprint 2 (Phase 1), Sprint 4 decision gate (Phase 2)
