# 03d: Navigator URL Query Parameter Sync & History Navigation

**What to build:** Implement a pure URL query parameter codec and wire `/navigator` to hydrate trip state from URL parameters on load, push confirmed trip edits to browser history via `window.history.pushState`, and re-hydrate state on browser Back/Forward (`popstate`).

**Blocked by:** 03a: Prop-Driven Demo Mode & Navigator Entry-Point Behavior; 03b: Clear All Action on Routing Options Card; 03c: Departure Picker Commit on Confirm or Close

**Status:** ready-for-agent

- [ ] A pure URL query parameter codec (`routeQueryCodec` or equivalent) serializes and parses `origin` (`lng,lat`), `destination` (`lng,lat`), `originLabel`, `destinationLabel`, `budget` (integer dollars `>= 0`), `depTimeOption` (`Leave Now` / `Depart At`), `departureDttm` (omitted when in **Leave Now**), and `demo` (`true`). (`selectedRoute` is not stored in the URL; loaded **Geo Routes** always default to the `'best'` route.)
- [ ] Pure codec verification covers round-trip encoding/decoding, `Leave Now` omitting `departureDttm`, `demo=true` handling, missing/partial parameters, and malformed values (ignoring invalid individual fields per-field rather than falling back to **Demo Mode**).
- [ ] Opening `/navigator` with URL query parameters hydrates those trip inputs (including partial inputs such as `origin`-only from **Full Screen** and labels), skips geolocation when coordinates are provided, and fetches the matching **Geo Route** from the backend when both `origin` and `destination` are present without pushing a duplicate history entry on mount (and keeps `?demo=true` intact on initial **Demo Mode** load).
- [ ] `window.history.pushState` is called on `/navigator` **only** when:
  1. Both `origin` and `destination` are confirmed and a user-initiated fetch request is dispatched (after any debounce, such as the `800ms` **Commute Budget** debounce), including subsequent edits while all inputs are filled in that trigger another fetch—stripping `demo=true` if present; or
  2. The user clicks **Clear** (pushing bare `/navigator`).
  Partial edits while either `origin` or `destination` is missing, clicking a different **Geo Route**, automatic 5-minute **Leave Now** refreshes, and hydration/`popstate` fetches do **not** call `pushState`.
- [ ] Browser Back/Forward (`popstate`) re-evaluates `window.location.search` using the same startup precedence rules (trip params → hydrate inputs and fetch if both coordinates are present; `?demo=true` → restore **Demo Mode**; bare `/navigator` → clear to empty **Leave Now** + `$0`) without pushing a duplicate history entry.
- [ ] Production build (`next build`), linting (`eslint`), pure codec verification, and live browser checks (reload persistence, shareable URL, and Back/Forward navigation) pass.
