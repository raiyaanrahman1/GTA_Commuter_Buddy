# 03d: Navigator URL Query Parameter Sync & History Navigation

**What to build:** Implement a pure URL query parameter codec and wire `/navigator` to hydrate trip state from URL parameters on load, push confirmed trip edits to browser history via `window.history.pushState`, and re-hydrate state on browser Back/Forward (`popstate`).

**Blocked by:** 03a: Prop-Driven Demo Mode & Navigator Entry-Point Behavior; 03b: Clear All Action on Routing Options Card; 03c: Departure Picker Commit on Confirm or Close

**Status:** ready-for-agent

- [ ] A pure URL query parameter codec (`routeQueryCodec` or equivalent) serializes and parses `origin` (`lng,lat`), `destination` (`lng,lat`), `originLabel`, `destinationLabel`, `budget` (integer dollars `>= 0`), `depTimeOption` (`Leave Now` / `Depart At`), `departureDttm` (omitted when in **Leave Now**), `selectedRoute` (0-based integer index, omitted when `null`), and `demo` (`true`).
- [ ] Pure codec verification covers round-trip encoding/decoding, `Leave Now` omitting `departureDttm`, `demo=true` handling, missing/partial parameters, and malformed values (ignoring invalid individual fields per-field rather than falling back to **Demo Mode**).
- [ ] Opening `/navigator` with valid URL query parameters hydrates those trip inputs (including labels), skips geolocation when coordinates are provided, and fetches the matching **Geo Route** from the backend without pushing a duplicate history entry on mount.
- [ ] Confirmed user edits on `/navigator` (origin/destination selection, **Commute Budget** commit, departure mode/time commit, **Geo Route** selection, and **Clear**) push the updated URL via `window.history.pushState` (stripping `demo=true` on first edit, and clearing all query params on **Clear**).
- [ ] Browser Back/Forward (`popstate`) re-parses `window.location.search`, updates map/form state (inputs, labels, budget, departure mode/time, selected route), and fetches the **Geo Route** if both coordinates are present (or clears if empty) without pushing a duplicate history entry.
- [ ] Production build (`next build`), linting (`eslint`), pure codec verification, and live browser checks (reload persistence, shareable URL, and Back/Forward navigation) pass.
