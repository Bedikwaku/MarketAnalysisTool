# Backtesting Platform One-Pager (Task 1)

## Status

Verified

## Product Definition

Build a web app-first backtesting platform for independent quant teams that supports equities, bonds, and futures, with paper trading only.

## Why This Product

Independent teams need institutional-level research quality without institutional complexity. Most tools fail at one or more of these points:

- Data quality and point-in-time correctness
- Realistic execution costs and fill modeling
- Reproducible experiments and decision traceability

This product wins by reducing false alpha and improving confidence before paper deployment.

## Target User

- Independent quant and PM teams (roughly 2-15 users)
- Cross-asset strategy researchers in equities, bonds, and futures

## V1 Scope (Must Have)

1. Multi-provider free data abstraction

- Unified schema across free providers
- Provider failover and source quality scoring
- Dataset versioning and cached retrieval

2. Deterministic backtest engine

- Event-driven simulation
- Deterministic run replay from fixed config + dataset version
- Core portfolio accounting and trade lifecycle handling

3. Realism layer

- Slippage, spread, commissions, latency assumptions
- Partial fill support and order state transitions
- Asset-aware trading calendar/session handling

4. Portfolio and risk controls

- Position sizing, leverage and exposure limits
- Turnover and concentration constraints
- Portfolio-level risk checks

5. Validation guardrails

- Walk-forward analysis
- Regime split performance checks
- Basic leakage and overfit diagnostics

6. Web app-first research workflow

- Strategy run creation and monitoring
- Side-by-side run comparison
- Tear sheets and experiment history

7. Paper-trading bridge

- Paper account simulation handoff
- Backtest vs paper drift monitoring

## Delivery Cadence

Bi-weekly releases.

```text
ASCII Timeline (Bi-Weekly Sprints)

Sprints:  | S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 |
-----------------------------------------------------
Data Layer + Provider Abstraction | ## | ## | .. | .. | .. | .. | .. | .. |
Core Backtest Engine              | ## | ## | ## | .. | .. | .. | .. | .. |
Execution Realism Pack            | .. | .. | ## | ## | .. | .. | .. | .. |
Portfolio + Risk Controls         | .. | .. | .. | ## | ## | .. | .. | .. |
Validation Guardrails             | .. | .. | .. | .. | ## | ## | .. | .. |
Web App Research UX               | .. | ## | ## | ## | ## | ## | .. | .. |
Paper Trading Bridge              | .. | .. | .. | .. | .. | ## | ## | .. |
Hardening + Release Prep          | .. | .. | .. | .. | .. | .. | ## | ## |

Legend: ## = active sprint allocation, .. = no active allocation.
```

## Quality Gates

- Reproducibility: identical inputs must produce identical outputs.
- Data integrity: missing bars, anomalies, and corporate action issues auto-flagged.
- Reality gap control: backtest-paper divergence tracked with thresholds and alerts.
- Performance baseline: strategy runtime and queue latency monitored per release.

## Non-Goals (Current Phase)

- Live broker execution
- Paid data providers
- Preventive hiring

## Staffing Policy

No preventive hiring. Additional hiring is only triggered when an active blocker causes repeated delivery or quality issues and mitigation options have been exhausted.

## Accepted Decisions

- Asset classes: equities, bonds, futures
- Product surface: web app first
- Data strategy: multi-provider abstraction, free providers only
- Customer segment: independent teams
- Trading scope: paper only

## Supporting Artifacts

- System validation test plan: docs/system-validation-test-plan.md
- API documentation: docs/backtesting-platform-api.md
