Status: ready-for-agent

# Frontend Demo Mode

## Problem Statement

When a visitor opens the application, the map starts empty with no origin, destination, **Commute Budget**, or **Geo Route** displayed, and immediately prompts for browser geolocation. Even though the backend already pre-warms and permanently caches a **Demo Route**, the frontend does not yet load it on startup, so new visitors do not see an immediate working example of the application.

## Solution

Add a toggleable **Demo Mode** to the frontend (controlled by a single boolean flag in code). When enabled, the UI pre-populates the origin, destination, **Commute Budget**, and **Depart At** departure time to match the backend **Demo Route** presets, skips the initial browser geolocation prompt, and—once the map finishes loading—frames the route bounds and fetches the **Demo Route** from `POST /api/route` with the standard loading and route-drawing animations. All controls remain fully interactive afterward.

## User Stories

1. As a first-time visitor, I want the map to automatically load a preset **Demo Route** when I open the site, so that I immediately understand what the application does without having to type addresses.
2. As a first-time visitor, I want the origin search box to display `"Hamilton Public Library"` and the destination search box to display `"Markham Public Library - Thornhill Community Centre Branch"`, so that I can see a realistic cross-GTA commute example.
3. As a first-time visitor, I want the **Commute Budget** slider to start at `$40`, so that I can see how a partial/moderate toll budget optimizes the route.
4. As a first-time visitor, I want the departure selector to start on **Depart At** with the upcoming Tuesday at 8:00 AM Toronto time, so that the route reflects a realistic weekday morning rush-hour commute.
5. As a first-time visitor, I want the page to skip requesting my browser's geolocation on startup when **Demo Mode** is active, so that I am not interrupted by a permission prompt or pulled away from the **Demo Route** viewport.
6. As a first-time visitor, I want the map to fit its bounds around the demo origin and destination once the map loads, so that the entire **Demo Route** is visible on screen.
7. As a first-time visitor, I want the standard loading overlay and route-drawing animation to play while the **Demo Route** is fetched after the map loads, so that the experience accurately reflects how **Geo Route** requests behave.
8. As a visitor exploring the **Demo Route**, I want the search boxes, **Commute Budget** slider, and departure time selector to remain fully interactive, so that I can adjust the budget, change the departure time, or search for my own trip right away.
9. As a visitor who clears or edits a pre-populated search box, I want Mapbox search suggestions to resume normally, so that I can pick a new origin or destination without friction.
10. As a developer, I want the frontend **Demo Mode** coordinates, **Commute Budget**, and departure time calculation to match the backend **Demo Route** presets independently without an extra **API Endpoint** call, so that the frontend hits the permanently cached **Demo Route** on `POST /api/route` every time.
11. As a developer, I want **Demo Mode** to be controlled by a single boolean flag in frontend code (with no UI toggle), so that I can enable or disable it cleanly for demos or production builds.

## Implementation Decisions

- **Code-level feature flag**: Introduce a dedicated demo configuration module exporting a single boolean flag (`DEMO_MODE = true`) alongside the demo preset constants. No runtime UI toggle is provided.
- **Direct coordinates and display labels**: Hardcode both the display labels (`"Hamilton Public Library"` and `"Markham Public Library - Thornhill Community Centre Branch"`) and their exact `[longitude, latitude]` coordinates (`[-79.87042282, 43.25923426]` and `[-79.40029542, 43.8197574]`) in the frontend demo constants. Do not call the Mapbox Search API at runtime for these presets, because Mapbox geocoding could return slightly different coordinates and miss the backend **Demo Route** cache key.
- **Search input initial state**: Extend the search input component to accept an optional initial text value. When initialized with a preset label, suppress Mapbox `suggest` queries until the user edits or clears the input, matching the existing behavior used for `"Your Location"`.
- **Independent departure time calculation**: Implement a pure helper in the route utilities module that computes the closest following Tuesday at `08:00:00` in `America/Toronto` (rolling forward 7 days when `now >= Tuesday 08:00:00`, handling EST/EDT transitions via `Intl.DateTimeFormat`) and returns a UTC ISO-8601 string.
- **Departure mode and picker display**: When **Demo Mode** is enabled, initialize departure mode to **Depart At** and `departureDttm` to the computed UTC ISO string. Keep the existing `DateTimePicker` behavior of displaying `new Date(departureDttm)` in the browser's local timezone, and rely on `useDepartureRefresh`'s existing guard (`depTimeOption !== 'Leave Now'`) so the preset time is not overwritten.
- **Budget initialization**: When **Demo Mode** is enabled, initialize `budget` to `40` (dollars), which the existing fetch hook converts to `4000` cents for `POST /api/route`.
- **Geolocation suppression on mount**: Update the map view hook so that when **Demo Mode** is enabled, it skips the automatic `getCurrentPosition()` call on mount.
- **Post-map-load fetch and bounds fit**: In the map state orchestration hook, wait until `mapInstance` becomes available (after the map's `onLoad` event fires), then once fit the map bounds to the demo origin and destination and enqueue the `POST /api/route` fetch through the existing fetch hook so the standard loading overlay and route-drawing animation run identically to user-triggered requests.
- **Post-load interactivity**: Once initialized, all state setters and option handlers behave identically to non-demo mode.

## Testing Decisions

- **Testing philosophy**: Test external behavior and observable outputs (computed timestamps, request payloads, rendered UI state) rather than internal hook state or private helpers.
- **Seam 1 — Demo departure time calculation**: Test the pure `America/Toronto` Tuesday 8:00 AM helper directly across boundary cases (before Tuesday 08:00, exactly Tuesday 08:00, after Tuesday 08:00, and across EST/EDT daylight saving transitions) to verify parity with the backend **Demo Route** schedule.
- **Seam 2 — Map state & fetch integration**: Test at the map state / component boundary with `fetch` (`POST /api/route`) and map load mocked (or via `next build` + `eslint` + live browser verification against the running backend, as the frontend currently has no JS test runner configured) to verify that when `DEMO_MODE` is `true`:
  - Geolocation is not requested on mount.
  - No `POST /api/route` request fires before `mapInstance` loads.
  - Once `mapInstance` loads, `POST /api/route` is called once with the exact `[latitude, longitude]` coordinates, `budget: 4000`, and the UTC Tuesday 8:00 AM Toronto timestamp, while search inputs display the expected library names and **Commute Budget** shows `$40`.
  - When `DEMO_MODE` is `false`, startup behavior is unchanged.
- **Prior art**: The backend `Demo Route` tests verify schedule rollover and cache-key parity using injected clock functions (`now_fn`); the frontend departure helper should similarly accept an optional `now` parameter for deterministic testing.

## Out of Scope

- Adding a user-facing UI toggle or URL query parameter for **Demo Mode**.
- Modifying any backend **API Endpoint** or `Demo Route` caching logic.
- Adding a new backend endpoint to serve demo presets to the frontend.
- Configuring a full frontend test framework if not requested separately.

## Further Notes

- Frontend state stores coordinates in `[longitude, latitude]` (Mapbox/GeoJSON order) and flips them to `[latitude, longitude]` when posting to `POST /api/route`; the hardcoded demo coordinates must respect this convention.
- **Demo Mode** is documented in `GLOSSARY.md` alongside **Demo Route**.
