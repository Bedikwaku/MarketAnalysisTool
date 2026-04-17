# Commit Task 031: Add Demo Mode DOM Test IDs for E2E

Status: ToDo

## Goal

Add stable id attributes to key Demo Mode UI elements so browser-driver tests can target deterministic selectors.

## Scope

- Add id attributes to important Demo Mode elements, including:
  - symbols input/control
  - field selector
  - range selector
  - interval selector
  - load/fetch action button
  - chart/plot container
  - warnings panel/container
  - per-series legend/item container
  - loading state and error state containers
- Keep ids stable and human-readable with a clear naming convention.
- Avoid changing visual behavior or API interactions.

## Suggested Naming Convention

- Prefix: `demo-market-`
- Examples:
  - `demo-market-symbols-input`
  - `demo-market-field-select`
  - `demo-market-range-select`
  - `demo-market-load-button`
  - `demo-market-chart`
  - `demo-market-warnings`

## Acceptance Criteria

- Key Demo Mode controls and render surfaces have unique id attributes.
- IDs are stable across rerenders and independent of data values.
- Existing unit/integration frontend tests remain green.

## Commit Message

`[feat] CTO-031: add stable demo mode dom ids for browser e2e tests`
