# 03a: Prop-Driven Demo Mode & Navigator Entry-Point Behavior

**What to build:** Refactor **Demo Mode** from a hardcoded global constant into a `demoMode` boolean prop on the map component, its state orchestration hook, and search field components. Configure `/navigator` so that visiting from the Navbar or a bare `/navigator` URL starts empty in **Leave Now** mode (centering on geolocation), while `/navigator?demo=true` (for `"Try It Out"`) starts in **Demo Mode**.

**Blocked by:** 01: Unified Light/Dark Theme, App Shell & Responsive Navbar; 02: Theme-Aware Map Overlays, Mapbox Basemap & Collapsible Mobile Controls

**Status:** ready-for-agent

- [ ] `MapDisplay`, `useMapState`, and `RouteSearchFields` accept `demoMode?: boolean` instead of reading a hardcoded `DEMO_MODE` constant directly; preset constants (`DEMO_ORIGIN_LABEL`, `DEMO_DESTINATION_LABEL`, `DEMO_ORIGIN_COORDS`, `DEMO_DESTINATION_COORDS`, `DEMO_BUDGET_DOLLARS`) remain in `demoConfig.ts`.
- [ ] `originLabel` and `destinationLabel` are tracked in `useMapState` (initialized to demo labels when `demoMode` is `true`, or `''` when `false`) and passed to `RouteSearchFields` / `MapSearchInput` so search input text stays synchronized with state.
- [ ] Visiting `/navigator` directly or via the Navbar (no query parameters) renders `MapDisplay` with `demoMode={false}`: empty origin/destination, `$0` **Commute Budget**, **Leave Now** departure mode, and geolocation centering in `useMapView`.
- [ ] Visiting `/navigator?demo=true` renders `MapDisplay` with `demoMode={true}`, pre-populating the **Demo Route** inputs, skipping geolocation, and loading the **Demo Route** once the map is ready.
- [ ] Production build (`next build`), linting (`eslint`), and live browser checks on `/navigator` and `/navigator?demo=true` pass.
