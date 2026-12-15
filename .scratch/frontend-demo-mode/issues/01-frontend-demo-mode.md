# 01: Implement Frontend Demo Mode

**What to build:** Add a code-toggleable **Demo Mode** to the frontend so that on startup, the UI pre-populates the **Demo Route** inputs (origin `"Hamilton Public Library"`, destination `"Markham Public Library - Thornhill Community Centre Branch"`, **Commute Budget** `$40`, and **Depart At** set to the upcoming Tuesday at 8:00 AM `America/Toronto` in UTC), skips the initial browser geolocation prompt, and—once the map finishes loading—frames the route bounds and fetches the cached **Demo Route** from `POST /api/route` with the standard loading and route-drawing animations, while leaving all controls interactive afterward.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] A single code-level boolean flag (`DEMO_MODE`) controls **Demo Mode** with no runtime UI toggle; when `false`, existing startup behavior is preserved.
- [ ] When **Demo Mode** is enabled, the origin and destination search inputs display `"Hamilton Public Library"` and `"Markham Public Library - Thornhill Community Centre Branch"` using hardcoded `[longitude, latitude]` coordinates matching the backend **Demo Route** (`[-79.87042282, 43.25923426]` and `[-79.40029542, 43.8197574]`), without triggering Mapbox `suggest` calls on mount.
- [ ] Editing or clearing a pre-populated search input re-enables Mapbox `suggest` queries normally.
- [ ] When **Demo Mode** is enabled, the **Commute Budget** slider and input initialize to `$40` (sent as `4000` cents to `POST /api/route`).
- [ ] When **Demo Mode** is enabled, the departure selector initializes to **Depart At** with the closest following Tuesday at `08:00:00` `America/Toronto` (rolling forward 7 days when `now >= Tuesday 08:00:00`, handling EST/EDT transitions), computed independently of the backend and sent as a UTC ISO-8601 string to `POST /api/route` while displayed in the browser's local timezone.
- [ ] When **Demo Mode** is enabled, the frontend skips requesting browser geolocation on mount.
- [ ] Once the map instance finishes loading, the frontend fits the map bounds to the demo origin and destination and triggers `POST /api/route`, playing the standard loading overlay and route-drawing animation.
- [ ] After the **Demo Route** loads, all controls (search inputs, **Commute Budget** slider, **Depart At** / **Leave Now** selector) remain fully interactive.
- [ ] The departure time helper is verified across boundary cases (before, at, and after Tuesday `08:00:00` `America/Toronto`, plus EST/EDT transitions), and the frontend builds and lints cleanly.
