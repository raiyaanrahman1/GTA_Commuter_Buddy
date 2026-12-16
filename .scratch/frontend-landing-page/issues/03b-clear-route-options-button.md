# 03b: Clear All Action on Routing Options Card

**What to build:** Add a compact **"Clear"** button in the top-right header row of the routing options card (next to `"Get Directions"`) so users can immediately reset all trip inputs, map overlays, and **Geo Route** labels back to a clean **Leave Now** state.

**Blocked by:** 03a: Prop-Driven Demo Mode & Navigator Entry-Point Behavior

**Status:** ready-for-agent

- [ ] `RoutingOptionsHeader` renders a compact **"Clear"** button in the top-right header row (styled with semantic tokens `text-ink-muted hover:text-ink hover:bg-surface-elevated`) wired to a `clearTrip` / `handleClear` action in `useMapState`.
- [ ] Clicking **"Clear"** clears any pending fetch queue, resets `origin`, `destination`, `originLabel`, and `destinationLabel` (including clearing the `MapSearchInput` text), clears displayed **Geo Route** data, `routeMetadata`, `fetchError`, `selectedRouteIndex`, and map markers/labels.
- [ ] Clicking **"Clear"** resets **Commute Budget** to `$0` and switches departure mode to **Leave Now** (with `departureDttm` updated to current time) without re-triggering **Demo Mode** during the same session.
- [ ] Works cleanly on both desktop and mobile (including when the mobile card is expanded).
- [ ] Production build (`next build`), linting (`eslint`), and live browser checks on `/navigator` (and `/navigator?demo=true`) pass.
