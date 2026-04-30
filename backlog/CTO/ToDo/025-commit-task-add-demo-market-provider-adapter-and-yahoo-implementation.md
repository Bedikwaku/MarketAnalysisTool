# Commit Task 025: Add Demo Market Provider Adapter and Yahoo Implementation

Status: Not Started
Owner: CTO

## Objective

Create provider abstraction and Yahoo implementation for demo market data.

## Plan

1. Define provider interface and response contract.
2. Implement Yahoo adapter with deterministic mapping to provider contract.
3. Add fixture-driven tests for success and failure scenarios.
4. Handle rate limit and timeout errors with explicit failure codes.

## Acceptance Criteria

- Provider adapter returns normalized provider payloads.
- Failure modes are captured without breaking the service.
- Tests cover success and common failure paths.

## Dependencies

- Task 024 schema definitions.
