# Task: Finalize Runs Payload Schema for QA Validation

## Owner

CTO

## Requested By

QA

## Date

2026-04-30

## Objective

Finalize and publish the run payload contract for rule definition and parameter inputs so QA can complete blocking/non-blocking validation and accessibility coverage.

## Background

QA task 003 in backlog/QA/ToDo is blocked pending payload contract approval. Current frontend tests only cover existing fields (seed, dataset version, required selectors) and cannot validate finalized entry/exit rule structure.

## Required Deliverables

- Canonical request schema for run creation payload including:
  - entry/exit rule object structure
  - parameter typing and constraints
  - date range constraints
  - warning vs error semantics
- Error code and message contract for validation failures.
- Versioned contract note indicating backward-compatibility expectations.

## Acceptance Criteria

- Schema is documented in technical docs and implementation references.
- QA can derive deterministic positive/negative test vectors from the published contract.
- At least one representative backend contract test confirms schema enforcement.

## Priority

High

## Related QA Task

- backlog/QA/ToDo/003-runs-parameters-and-rule-validation-tests.md
