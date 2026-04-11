# Sprint 2 Goals: Backend Statefulness and Web App UX Kickoff

Status: ToDo
Target Window: 2026-04-13 to 2026-04-24

## Objective

Convert Sprint 1 contract-first stubs into stateful and deterministic backend capabilities while starting Web App Research UX delivery for run-centric workflows.

## High-Level Goals

1. Move datasets ingestion from in-memory stub behavior to persisted lifecycle records.
2. Implement validation jobs with reproducible inputs and persisted outcomes.
3. Implement paper account and deployment persistence with drift computation baselines.
4. Add run replay metadata required for deterministic re-execution checks.
5. Start frontend foundation and implement first run workflow screens for the web app-first roadmap.
6. Expand integration test depth and CI checks for Sprint 2 behavior.
7. Keep API and model documentation synchronized with every contract or schema change.
8. Keep implementation and acceptance criteria database agnostic.
9. Require explicit approval only for external API contract changes; internal API changes can proceed with documentation updates.

## Definition of Done

- Datasets, validation, and paper endpoints are backed by persistent storage.
- Validation and drift responses include stable identifiers and reproducible metadata.
- Run records include immutable replay metadata required by system validation rules.
- Frontend includes at least one usable run-centric research flow screen integrated with backend APIs.
- Automated tests cover happy path and critical failure path behavior for all Sprint 2 additions.
- Internal API and model docs are updated in the same change sets for every new or changed endpoint.
