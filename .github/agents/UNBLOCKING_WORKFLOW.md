---
title: Unblocking Workflow
---

## Purpose

Define a standard, auditable process for unblocking work assigned to another agent. This ensures "unblock" means the blocking issue was resolved (or explicitly accepted) and leaves a clear artifact trail.

## When to use

- Use this workflow when you intend to change the status of a backlog item from Blocked to In Progress/Not Started.

## Required Artifacts

1. Approval or remediation document placed in the appropriate backlog folder (example: `backlog/Head of Product/ToDo/005-approve-demo-market-contract.md`) containing:
   - decision (APPROVE / APPROVE_WITH_CHANGE / REJECT)
   - approver name and date
   - reference to the blocking task file path
   - any required follow-up actions and owners
2. A short audit note appended to the blocking task indicating the artifact file path and timestamp.

## Steps to Unblock Another Agent

1. Investigate the blocker and gather evidence (docs, code, telemetry, meeting notes).
2. Create the required artifact file (see "Required Artifacts") in the appropriate backlog folder and commit it.
3. Update the blocked task file with a clear audit note that includes:
   - who approved or remediated the blocker
   - path to the artifact file
   - date/time of the change
4. Notify the blocked agent (e.g., add a comment on the task or create a ToDo for them) with the artifact link and any follow-up actions.
5. Only then change the task status from Blocked to the appropriate active state.

## Minimum Audit Content

- Approver: name and role
- Date (YYYY-MM-DD)
- Decision: APPROVE / APPROVE_WITH_CHANGE / REJECT
- Artifact path: repository-relative path to approval or remediation file
- Notes: short rationale and follow-up actions (if any)

## Examples

- Product approves an API contract: create `backlog/Head of Product/ToDo/005-approve-demo-market-contract.md` with the approval record and update the CTO task that was blocked.
- UX confirms a field list: create `backlog/UX Researcher/Done/xxx-ux-field-list-confirmation.md` with details and link it from the CTO task.

## Enforcement

- Agents must not remove the word "Blocked" nor change task status without producing the artifacts above.
- QA should validate that unblocks include artifacts as part of release checks.

## Why this matters

This workflow prevents silent status changes and preserves a clear decision trail for audits, PM reviews, and cross-team coordination.
