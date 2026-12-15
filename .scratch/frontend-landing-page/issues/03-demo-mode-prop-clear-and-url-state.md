# 03: Prop-Driven Demo Mode, Clear All Action & Navigator URL Query State

**What to build:** Refactor **Demo Mode** from a hardcoded constant into a prop on the map component, add URL query parameter persistence on `/navigator` backed by a tested pure serializer/parser codec, and add a one-click **"Clear"** button in the routing options card header so users can immediately reset all trip inputs to **Leave Now**.

**Blocked by:** 01: Unified Light/Dark Theme, App Shell & Responsive Navbar

**Status:** ready-for-agent

- [ ] The map display component and its state orchestration hook accept `demoMode` as a boolean prop instead of reading a hardcoded boolean constant directly.
- [ ] A pure URL query parameter codec serializes and parses trip inputs (`origin`, `destination`, `originLabel`, `destinationLabel`, `budget`, `depTimeOption`, `departureDttm`, `selectedRoute`) and is verified across round-trip encoding/decoding, missing or partial parameters, and malformed values (safely falling back to **Demo Mode** defaults).
- [ ] Opening `/navigator` with valid URL query parameters hydrates those trip inputs and fetches the matching **Geo Route** from the backend (skipping **Demo Mode**); editing inputs on `/navigator` syncs the URL query string via history replacement so reloading restores the same trip.
- [ ] Opening `/navigator` with no URL query parameters starts in **Demo Mode** (pre-populated with the **Demo Route**).
- [ ] Clicking the compact **"Clear"** button in the routing options card header (styled with semantic tokens `text-ink-muted hover:text-ink hover:bg-surface-elevated`) clears origin, destination, displayed **Geo Route** overlays/labels, and URL query parameters (on `/navigator`), resets **Commute Budget** to `$0`, and switches departure mode to **Leave Now** without re-triggering **Demo Mode** in the same session.
- [ ] Production build (`next build`), linting (`eslint`), pure codec verification, and live browser checks on `/navigator` pass.
