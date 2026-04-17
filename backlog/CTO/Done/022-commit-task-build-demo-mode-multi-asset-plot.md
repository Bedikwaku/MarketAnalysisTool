# Commit Task 022: Build Demo Mode Multi-Asset Plot MVP

Status: ToDo

## Goal

Deliver a simplified "Demo Mode" experience that lets users quickly plot one or more major assets/indices with daily market data for a limited demo.

## Business Context

User feedback says the current product is too complex and not reliable enough for demo use.
Corporate request for MVP is narrowed to:

- charting major assets and indices
- selecting more than one asset at a time
- minimal clicks and fast render

## Scope (In)

- Add a dedicated Demo Mode entry point.
- Bypass login in Demo Mode.
- Desktop-first layout only.
- Provide a charting area and a control console that changes what is plotted.
- Support multi-select assets (overlay multiple series on one chart).
- Use daily data with up to 1 month lag tolerance.
- Default historical window available: 1Y.
- Time-range presets: 1M, 3M, 6M, 1Y, 3Y, 5Y, ALL.
- Global preset application to all selected assets.
- Instant chart updates when controls change (no Apply button).
- Legend interaction: click legend items to hide/show a series.
- Data fields selectable for plotting: Open, Close, Volume.
- Chart type toggle: line or bar.
- Data source can use Yahoo Finance (or equivalent/free combination).

## Scope (Out)

- Login/auth flows.
- Live tick/intraday streaming.
- Strategy creation/backtest workflow.
- Mobile optimization.
- Export (PNG/CSV).
- Candlestick and other advanced chart types.
- Dual-axis and advanced chart analytics.

## Required Asset Universe (MVP)

Implement as a curated fixed list (no free-text search required):

- Gold: `GC=F`
- US 10Y Treasury yield: `^TNX`
- SPY: `SPY`
- Brent oil futures: `BZ=F`
- WTI oil futures: `CL=F`
- FTSE 40 request mapped to CAC 40 for MVP: `^FCHI`
- EURUSD: `EURUSD=X`
- Bitcoin: `BTC-USD`

Note: For this MVP, the "FTSE 40" request is implemented as CAC 40 (`^FCHI`) to keep a clear single-symbol mapping in Yahoo Finance.

## UX Requirements

- User can reach Demo Mode and render first chart within 9 clicks total.
- No default preloaded assets; user chooses from empty state.
- Multi-select must support selecting 2+ assets and plotting all selected assets together.
- Controls should be visible without deep navigation.

## Data and Behavior Requirements

- Frequency: daily only.
- Live requirement: data must be current within up to 1 month lag.
- Initial default range when first asset selected: 1Y.
- Acceptance baseline additionally requires that at least 3M daily history can be rendered for at least one asset.
- Support Open/Close/Volume field switching for selected assets.
- If a selected field is unavailable for a symbol (for example, yield series volume), show a non-blocking notice and continue rendering available series.

## Non-Functional Requirements

- Initial load to interactive chart controls: <= 20 seconds.
- Chart update after add/remove asset or control change: <= 10 seconds.
- Must degrade gracefully when one provider fails (partial render preferred over full failure).

## Recommended Technical Approach (Speed-First)

- Implement Demo Mode as an isolated route/page in frontend.
- Use a small backend proxy endpoint for market data retrieval and normalization to avoid CORS/rate-limit breakage in frontend.
- Cache recent responses server-side for demo stability.
- Normalize response shape for all assets and fields before returning to UI.

## QA and Acceptance Criteria

- Demo Mode is reachable without login.
- User can select and plot at least 2 assets simultaneously.
- User can switch plot field between Open, Close, Volume and chart updates instantly.
- User can switch range presets and chart updates for all selected assets.
- Legend hide/show works for individual series.
- At least 1 asset renders daily prices across a 3M period.
- Performance checks pass against 20s initial and 10s update thresholds in demo environment.

## Deliverables

- Frontend Demo Mode screen and controls.
- Data retrieval integration for required symbols.
- Automated tests:
  - component tests for selector, field toggle, and range controls
  - integration test for multi-select overlay rendering
  - browser-driver test for end-to-end flow (open demo mode -> select 2 assets -> render -> change range)
- Updated docs:
  - src/frontend/README.md
  - docs/system-validation-test-plan.md (append demo-mode validation checks)

## Open Questions / Assumptions

- Assumption A1: "line or graph" interpreted as line/bar toggle.
- Assumption A2: Metrics are optional; include only if low effort after core chart flow is stable.
- Assumption A3: "Not live data" is acceptable as long as data recency is within 1 month.

## Estimate (ASAP MVP)

- 3 to 5 working days for a stable demo-capable increment with tests.
- Fastest path if using existing charting library and lightweight backend proxy.
