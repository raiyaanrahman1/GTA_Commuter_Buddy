Status: ready-for-agent

# Frontend Landing Page & Multi-Page Experience

## Problem Statement

Currently, visiting **GTA CommuterBuddy** drops users straight into a full-screen map with no context explaining what the application solves, how budget-constrained toll routing works, or how the underlying routing engine operates. There is no navigation structure separating an accessible product overview from the full-screen mapping tool or technical architecture breakdown, no light/dark mode support (with hardcoded light map overlays), no way to carry trip parameters via URL when expanding or sharing a route, and no quick way to clear pre-populated **Demo Mode** inputs.

## Solution

Transform the frontend into a modern, responsive, light/dark-mode-aware three-page application (`/` Overview, `/navigator` Navigator, and `/under-the-hood` Under the Hood) unified by a persistent Navbar:

- **Overview (`/`)**: An accessible, jargon-free landing page featuring a stacked Hero with an interactive embedded map starting in **Demo Mode** (whose **Demo Route** polyline animation waits until the map is at least 75% visible), a **Full Screen** transition to `/navigator` (`/navigator?demo=true` when **Demo Mode** inputs are untouched, trip query parameters when modified, or bare `/navigator` when cleared), clear explanations of **The Problem**, **How It Works**, and user-facing **Features**, plus a non-overlapping sticky Table of Contents on desktop and a sticky collapsible equivalent on mobile.
- **Navigator (`/navigator`)**: The dedicated full-screen mapping experience, starting empty in **Leave Now** mode with a `$0` **Commute Budget** when visited directly or from the Navbar (and starting in **Demo Mode** only when opened via `"Try It Out"` at `/navigator?demo=true`), syncing trip parameters to the URL via `window.history.pushState` only when all required inputs are confirmed and a user-initiated fetch is dispatched (or when clicking **Clear**), with `popstate` Back/Forward support, a one-click **Clear** action to reset all inputs to **Leave Now**, and collapsing routing controls on mobile viewports.
- **Under the Hood (`/under-the-hood`)**: A technical deep dive walking through the pre-loaded road networks and 5-step routing pipeline using existing graph and toll-rate visualizations (explicitly marked as under-the-hood visuals rather than actual UI), alongside engineering highlights.

## User Stories

1. As a first-time visitor, I want to land on an Overview page at `/` with a clear tagline and plain-English description of **GTA CommuterBuddy**, so that I immediately understand what the app does without technical jargon.
2. As a first-time visitor, I want to interact with a live map directly in the Hero section starting in **Demo Mode**, so that I can try adjusting the **Commute Budget** or searching routes before navigating away.
3. As a first-time visitor scrolling the Overview page, I want the Hero map's **Demo Route** polyline animation to wait until the map is at least 75% visible in my viewport, so that I actually see the route animation play instead of missing it off-screen.
4. As a visitor on a shorter laptop or mobile screen, I want the embedded Hero map's height capped responsively, so that the 75% visibility threshold is always reachable when scrolling.
5. As a visitor interacting with the Hero map, I want a **Full Screen** button overlay on the map that opens `/navigator?demo=true` (**Demo Mode**) if I haven't modified any trip options or clicked **Clear**, opens bare `/navigator` if I clicked **Clear** without entering new inputs, or opens `/navigator` with my edited origin, destination, **Commute Budget**, and departure mode/time persisted in the URL (even if not all trip inputs have been filled in yet), so that I can continue working where I left off in full screen.
6. As a visitor on the Overview page, I want a `"Try It Out"` button that takes me to `/navigator?demo=true` (starting in **Demo Mode**) and a `"View GitHub"` button that opens the project's GitHub repository, so that I can jump straight into a live demo of the app or inspect the source code.
7. As a non-technical commuter, I want to read a concise `"The Problem"` section explaining why GTA rush-hour traffic, Highway 407 ETR per-kilometer tolls, and existing mapping tools fail budget-conscious drivers, so that I understand the motivation behind the app.
8. As a non-technical commuter, I want a simplified `"How It Works"` section broken into clear steps, so that I can understand how **GTA CommuterBuddy** balances toll cost and travel time without needing a computer science background.
9. As a non-technical commuter, I want a `"Features"` section highlighting only user-facing capabilities (budget-constrained toll routing, **Leave Now** / **Depart At** traffic modes, smart search & current location, and interactive route summaries with automatic refreshes), so that I know what the app can do for me without being overwhelmed by backend implementation details.
10. As a desktop visitor on the Overview page, I want a sticky, non-intrusive Table of Contents in a dedicated right rail that never overlaps page content, always shows section labels, highlights the active section in one color, and uses a distinct hover color, so that I can orient myself and jump between sections effortlessly.
11. As a mobile visitor on the Overview page, I want a slim sticky collapsible Table of Contents bar directly below the Navbar displaying `"On this page: <Current Section>"` that expands into an inline dropdown and closes on tap, so that I can jump between sections without floating buttons obscuring the map.
12. As a desktop visitor on any page, I want a top Navbar with the **`GTA CommuterBuddy`** logo and map/navigation icon on the left, links to **Overview**, **Navigator**, and **Under the Hood** in the center (with the current page highlighted), and a light/dark mode toggle plus a GitHub repository icon on the right, so that I can navigate seamlessly across the site.
13. As a mobile visitor on any page, I want the top Navbar to keep the logo and light/dark mode toggle visible while placing the three page links (active page highlighted) and the GitHub link inside a right-side slide-out drawer triggered by a hamburger button, so that navigation stays clean and thumb-friendly on small screens.
14. As a visitor opening the site for the first time, I want the application to default to dark mode, so that it has a modern, low-glare appearance out of the box.
15. As a visitor switching between light and dark mode, I want all page backgrounds, cards, text, Navbar, Table of Contents, map UI overlays, and the Mapbox basemap (`dark-v11` in dark mode, `streets-v12` in light mode) to adapt cleanly with strong legibility, so that the entire experience feels cohesive in either theme.
16. As a commuter navigating to `/navigator` from the Navbar or directly via a bare URL without query parameters, I want the map to start empty in **Leave Now** mode with a `$0` **Commute Budget** (centering on my current location when available) instead of **Demo Mode**, so that I can immediately enter my own daily commute without clearing demo inputs first.
17. As a user on `/navigator`, I want my trip inputs (origin, destination, labels, **Commute Budget**, and departure mode/time) to sync to the URL query parameters via `pushState` whenever all required inputs are confirmed and trigger a fetch request (or when I click **Clear**), with browser Back/Forward support, so that reloading the page restores my trip, I can share a link to a specific route setup, and I can step back/forward through previous routes.
18. As a user on `/navigator` or the Hero map, I want a compact **"Clear"** button in the routing options card header that clears origin, destination, displayed **Geo Route** overlays/labels, and URL query parameters (on `/navigator`), resets **Commute Budget** to `$0`, and switches departure mode to **Leave Now**, so that I can immediately start a fresh trip from scratch.
19. As a mobile user on `/navigator` or the Hero map, I want the routing options card to be collapsible, so that it does not cover the entire map viewport on narrow phone screens.
20. As a technical visitor or recruiter, I want an **Under the Hood** page at `/under-the-hood` with an overview of the architecture and v1 limitations (reduced candidate graph, light vehicles only), so that I understand the engineering trade-offs upfront.
21. As a technical visitor on `/under-the-hood`, I want a step-by-step **Technical Flow** section walking through pre-loaded road networks (**GTA Graph** and **407 Toll Graph**) and the 5-step per-request pipeline (**User Route Graph**, **Connected Graph**, HERE API real-time edge weights, official 407 ETR toll pricing, and Constrained Dijkstra's Algorithm) accompanied by the existing graph and toll-rate images, so that I can see how the routing engine works visually.
22. As a technical visitor viewing diagrams on `/under-the-hood`, I want every graph image clearly badged and captioned as an under-the-hood graph visualization and not actual UI, so that there is no confusion between debug/graph diagrams and the live web interface.
23. As a technical visitor on `/under-the-hood`, I want an **Engineering Features** section highlighting the pre-loaded OSMnx road networks, 5-minute sliding TTL route cache, Redis-backed rate limiting, geolocation accuracy caching, custom Mapbox search UI, and modular architecture with tests, so that I can evaluate the system's engineering quality.
24. As a visitor on any page, I want subtle, sleek scroll-reveal and hover transitions that feel responsive without bloating page load times, so that the site feels polished and modern.

## Implementation Decisions

### Routing, Branding & Navigation
- **Three App Router Pages**:
  - `/` renders the **Overview** page.
  - `/navigator` renders the full-screen **Navigator** page (moving the existing full-screen map page here).
  - `/under-the-hood` renders the **Under the Hood** page.
- **User-Facing Brand Name**: Standardize user-facing copy and the Navbar logo to **`GTA CommuterBuddy`** (one space). Internal identifiers, repo links, and existing docs remain unchanged.
- **Persistent Navbar**: Rendered in the root layout above page content across all three routes.
  - *Desktop*: Left logo (`GTA CommuterBuddy` paired with a map/navigation icon), center links (`Overview`, `Navigator`, `Under the Hood`) with active route highlighting, right light/dark color-scheme toggle and GitHub icon linking to `https://github.com/raiyaanrahman1/GTA_Commuter_Buddy`.
  - *Mobile*: Keeps the logo and light/dark toggle in the top bar; a hamburger icon opens a right-side Mantine `Drawer` containing the three page links (active page highlighted) and the GitHub link.
- **Icons & Animations**: Install `@tabler/icons-react` (Mantine's standard icon pairing) for Navbar, UI, GitHub, theme toggle, full-screen, and feature icons. Implement sleek transitions, scroll reveals, and active-section tracking using CSS/Tailwind transitions and `IntersectionObserver` rather than adding a heavy JS animation library.

### Theme & Light/Dark Mode
- **Unified Color Scheme & Semantic Tokens**: Configure Mantine with `defaultColorScheme="dark"`, `ColorSchemeScript`, and a shared `createTheme` (`highwayBlue` primary + `ontarioTeal` secondary) in the root layout, and sync Tailwind v4 dark mode to Mantine's `data-mantine-color-scheme="dark"` attribute via semantic CSS tokens (`--canvas`, `--surface`, `--surface-elevated`, `--edge`, `--ink`, `--ink-muted`, `--brand`, `--accent`) in `globals.css`:
  - *Light Mode ("407 Navy & Warm Paper")*: Warm off-white canvas (`#f6f4ef`) with a subtle top radial tint wash, crisp white surfaces (`#ffffff`), warm hairline borders (`#e4dfd6`), deep charcoal text (`#17191c`), Deep Highway 407 Blue primary (`#1546a0`) for navigation/CTAs/selected **Geo Route** highlights, and Ontario Highway Teal (`#0f766e`) for Table of Contents hover states and budget/savings indicators.
  - *Dark Mode ("Midnight Slate")*: Deep midnight canvas (`#0b101b`) with a subtle top radial tint wash, elevated surfaces (`#131a29`), crisp borders (`#242e42`), and brightened 407 Blue (`#2563eb` / `#7aa7ff`) and Ontario Teal (`#14b8a6` / `#2dd4bf`) accents for WCAG contrast.
- **Map & Overlay Theming**: Replace hardcoded light-only classes on the map routing options card, search inputs, route selector list, loading/error states, and route labels with theme-aware light/dark styles. Switch the Mapbox basemap dynamically between `mapbox://styles/mapbox/dark-v11` (dark mode) and `mapbox://styles/mapbox/streets-v12` (light mode).

### Map Component Refactoring, Demo Mode Prop & Visibility Trigger
- **Prop-Driven Demo Mode**: Refactor the map display component, its state orchestration hook, and search field components to accept `demoMode` as a boolean prop (defaulting to `false` on `/navigator` unless `?demo=true` is present, and `true` on the `/` Hero map) instead of reading a hardcoded global constant directly. Keep the demo preset constants (labels, coordinates, budget, Tuesday 8:00 AM schedule) in the demo configuration module. When `demoMode` is `false` and no URL coordinates are provided, `useMapView` centers the map using browser geolocation.
- **Embedded vs. Full-Screen Presentation**: Support an embedded presentation mode on `/` (framed container with a responsive height cap such as `min(600px, 75vh)` and a **Full Screen** overlay button) alongside the full-viewport presentation on `/navigator`.
- **Visibility-Triggered Animation (Overview Hero)**: Accept an optional visibility-gating prop (enabled on `/`) backed by `IntersectionObserver` at a `0.75` threshold. The **Demo Route** polyline drawing animation waits until the embedded map container is at least 75% visible in the viewport before playing (avoiding scroll-hijacking / "lock on").
- **Clear All Action**: Add a compact **"Clear"** button in the top-right header row of the routing options card (next to `"Get Directions"`). Triggering it clears origin and destination inputs/coordinates/labels, clears displayed **Geo Route** data and map labels, resets **Commute Budget** to `$0`, switches departure mode to **Leave Now**, and clears URL query parameters when on `/navigator` (without re-triggering **Demo Mode** during the same session).
- **Departure Picker Commit Behavior**: Update `DepartureTimeSelector` so the Mantine `DateTimePicker` holds a local draft value while its popover is open and only calls `handleDepartureChange` when the user confirms (clicks the submit button or closes/focuses out of the picker with a changed date), preventing premature API requests and history entries mid-edit.
- **Mobile Collapsible Controls**: Make the routing options card collapsible on mobile viewports (e.g., compact toggle header/chip) so the underlying map remains viewable and interactive on phone screens.

### URL Query Parameter Persistence
- **Pure URL Parameter Codec**: Introduce a dedicated utility module to serialize and parse trip inputs to/from URL query parameters: `origin` (`lng,lat`), `destination` (`lng,lat`), `originLabel`, `destinationLabel`, `budget` (integer dollars `>= 0`), `depTimeOption` (`Leave Now` / `Depart At`), `departureDttm` (omitted when in **Leave Now** so shared **Leave Now** links always use the recipient's current time on load), and `demo` (`true` only when entering from `"Try It Out"`). `selectedRoute` is not stored in the URL; loaded **Geo Routes** always default to the `'best'` route.
- **Startup Precedence & Partial/Malformed Params**: On `/navigator`, if URL trip parameters are present, hydrate state from the URL (including partial inputs such as only `origin` from **Full Screen**, without fetching until both `origin` and `destination` are set) and fetch the corresponding **Geo Route** from the backend when both coordinates are present (relying on the backend's 5-minute `SlidingTTLCache` for fast responses; no in-memory client handoff store), skipping geolocation when URL coordinates are provided. If `demo=true` is present with no trip parameters, start in **Demo Mode** (keeping `?demo=true` in the URL until the user triggers a new fetch or clicks **Clear**). If URL parameters are absent (e.g., Navbar **Navigator** link or bare `/navigator`), start empty in **Leave Now** mode with `$0` **Commute Budget** (never falling back to **Demo Mode**). Ignore any malformed individual parameters per-field while preserving valid ones.
- **Full Screen Handoff, `pushState` & `popstate` Sync**: Clicking **Full Screen** on the Hero map navigates to:
  - `/navigator?demo=true` (**Demo Mode**) if the user has neither modified any trip options (origin, destination, **Commute Budget**, **Leave Now** / **Depart At**, or departure date/time) nor clicked **Clear** since load (non-input interactions such as panning/zooming, toggling the mobile controls card, or selecting a different **Geo Route** do not count as trip-option edits, and the modified state is sticky even if an edited value is later changed back to the demo value);
  - bare `/navigator` (empty, without **Demo Mode**) if the user clicked **Clear** on the Hero map and has not entered new trip inputs afterward; or
  - `/navigator?...` with the current trip inputs encoded in the query string **even if not all trip inputs have been filled in** whenever the user has modified trip options on the Hero map (including new inputs entered after clicking **Clear**).
  On `/navigator`, `window.history.pushState` is called **only** when:
  1. Both `origin` and `destination` are confirmed and a user-initiated fetch request is dispatched (after any debounce, such as the `800ms` **Commute Budget** debounce), including subsequent edits to trip options while all inputs are filled in that trigger another fetch—stripping `demo=true` if present; or
  2. The user clicks **Clear** (pushing bare `/navigator`).
  Partial edits while either `origin` or `destination` is missing, clicking a different **Geo Route**, automatic 5-minute **Leave Now** refreshes, initial URL/demo hydration fetches, and `popstate` fetches do **not** call `pushState`. Browser Back/Forward (`popstate`) re-evaluates `window.location.search` using the same startup precedence rules (trip params → hydrate & fetch if complete; `?demo=true` → **Demo Mode**; bare `/navigator` → clear to empty **Leave Now** + `$0`) without pushing a duplicate history entry.

### Overview Page (`/`) Layout, Table of Contents & Approved Copy
- **Page Layout & Table of Contents**:
  - *Desktop*: Main content column alongside a dedicated sticky right rail for the Table of Contents (hidden on narrower viewports, never overlapping content). Section labels are always visible, with one distinct highlight color for the currently active section (tracked via `IntersectionObserver`) and a different color on hover.
  - *Mobile*: A slim sticky collapsible bar directly below the Navbar displaying `"On this page: <Current Section>"` that toggles an inline dropdown list of section links and auto-closes upon selection.
- **Hero Section (Stacked Layout)**: Centered headline, description, and `"Try It Out"` (`/navigator?demo=true`) + `"View GitHub"` buttons above the full-width framed interactive map.
  - *Approved Tagline*: "Faster GTA commutes, without blowing your toll budget."
  - *Approved Description*: "GTA CommuterBuddy helps Greater Toronto Area drivers find the fastest mix of Highway 407 ETR and toll-free roads that fits their exact trip budget—using real-time or scheduled traffic."
- **The Problem Section** *(approved copy)*:
  - "Rush hour in the GTA can be gruelling, and public transit isn't always practical for every commute. Highway 407 ETR can save significant time, but per-kilometer tolls add up fast."
  - "Existing apps don't solve the trade-off: standard maps like Google Maps only show the fastest toll route regardless of cost, and dedicated toll calculators won't let you set a dollar limit. That leaves commuters stuck doing clunky manual trial-and-error with highway waypoints and the 407 trip calculator."
- **How It Works Section** *(approved simplified 3-step copy)*:
  1. **Enter your trip & budget** — Pick your start, destination, departure time, and the maximum toll you're willing to pay.
  2. **We compare toll & toll-free options** — GTA CommuterBuddy checks live or predicted traffic along the 407 ETR and nearby toll-free roads.
  3. **Get your best route** — You get the fastest combination of 407 entrances, exits, and local roads that stays within your budget.
- **Features Section** *(approved 4 user-facing cards, strictly non-technical)*:
  1. **Budget-Constrained Toll Routing** — Set your exact toll budget and find the fastest mix of Highway 407 ETR and non-toll roads.
  2. **Live & Predictive Traffic** — Choose **Leave Now** for real-time traffic or **Depart At** to plan ahead using historical traffic models.
  3. **Smart Search & Current Location** — Quickly find addresses or places with autocomplete, or tap "Use Current Location" to start from where you are.
  4. **Interactive Route Summaries & Auto-Refresh** — Compare route times and toll costs visually with animated paths and automatic refreshes that keep travel times up to date.

### Under the Hood Page (`/under-the-hood`) Structure & Approved Copy
- **Intro & Scope Note**: Explains how **GTA CommuterBuddy** pairs real-time traffic routing (HERE API) with Constrained Dijkstra's Algorithm over pre-loaded OpenStreetMap road networks (OSMnx). Explicitly notes v1 scope limitations: routing runs on a reduced candidate graph (not a guaranteed global optimum across all GTA roads) and toll calculations currently support light vehicles (cars, SUVs, small trucks) using official 407 ETR rate charts.
- **Technical Flow (Step-by-Step)** — Every graph diagram displays a prominent badge/caption clarifying *"Under-the-hood graph visualization (not actual UI)"*:
  - **Pre-loaded on Startup**: Build the **GTA Graph** (major intersections) and **407 Toll Graph** (interchanges indexed by reference distance) via OSMnx and hold them in memory, illustrated with the existing side-by-side Before/After initial-to-preloaded graph images.
  - **Step 1 — Build the User Route Graph**: Query HERE API for 3 candidate routes and map their polylines onto the **407 Toll Graph** and **GTA Graph**; return immediately if no candidate is a **Budget-Eligible Route**. Illustrated with the user route graph image.
  - **Step 2 — Simplify into a Connected Graph**: Thin toll nodes to ≥ 5 km spacing and connect nearby non-toll nodes to their closest toll interchanges. Illustrated with the connected route graph image.
  - **Step 3 — Real-Time Edge Weights**: Query HERE API between graph waypoints to populate live or predictive travel durations as edge weights.
  - **Step 4 — Official 407 ETR Toll Pricing**: Compute segment toll costs from official 407 ETR light-vehicle rate tables rather than potentially outdated third-party estimates. Illustrated with the 407 toll rates chart image.
  - **Step 5 — Constrained Dijkstra's Algorithm**: Solve for the shortest-duration path whose cumulative toll cost stays under the user's **Commute Budget**. Illustrated with the evaluated best-route graph image.
- **Engineering Features** *(approved 6 technical cards)*:
  1. **Pre-Loaded In-Memory Road Networks** — OSMnx **GTA Graph** and **407 Toll Graph** are extracted and cached in memory before any user request arrives.
  2. **Sliding TTL Route Cache** — Backend `SlidingTTLCache` avoids recomputing identical requests within a 5-minute sliding window.
  3. **Redis-Backed Rate Limiting** — FastAPI + SlowAPI + Redis protect upstream routing API quotas.
  4. **Geolocation Accuracy Caching** — Frontend checks GPS accuracy and movement before re-querying location.
  5. **Custom Mapbox Search UI** — Built directly on Mapbox Search JS for cleaner, theme-consistent address and POI autocomplete.
  6. **Modular Architecture & Automated Tests** — Separated routing engine, FastAPI service layer, and typed Next.js frontend hooks with test coverage.

## Testing Decisions

- **Testing philosophy**: Verify external, user-observable behavior (rendered pages, navigation, theme switching, URL query parameter round-trips, visibility-gated animation, and map interactions) rather than internal React hook state or private helper implementation details.
- **Seam 1 — Rendered App / Browser Boundary (Primary, Highest Seam)**: Verified via production build (`next build`), linting (`eslint`), type checking, and live browser checks across both desktop and mobile viewports:
  - Default dark mode on initial load; toggling light/dark updates all three pages, map overlays, and the Mapbox basemap (`dark-v11` ↔ `streets-v12`).
  - Desktop Navbar active-route highlighting and mobile Navbar Mantine `Drawer` navigation.
  - Overview (`/`) displays approved copy across all four sections, starts the embedded map in **Demo Mode**, holds the **Demo Route** polyline animation until the map reaches ≥ 75% visibility, and highlights the active section in both the desktop right-rail TOC (without overlapping content) and the mobile sticky collapsible TOC bar.
  - Clicking **Full Screen** from `/` navigates to `/navigator?demo=true` (**Demo Mode**) when no trip options were modified and **Clear** was not clicked (including after panning/zooming, toggling mobile controls, or switching **Geo Routes**), navigates to `/navigator?...` with URL query parameters when trip options were modified (even if only partial inputs are filled in or after clicking **Clear** and entering new inputs) and loads the matching **Geo Route** when complete, or navigates to bare `/navigator` if cleared and left empty; clicking `"Try It Out"` navigates to `/navigator?demo=true` and starts in **Demo Mode**; refreshing `/navigator` with query parameters restores the same trip (defaulting to the `'best'` **Geo Route**); opening `/navigator` from the Navbar or with no query parameters starts empty in **Leave Now** mode with `$0` **Commute Budget**; `pushState` only fires on user-initiated fetch dispatch (after debounce) or **Clear** (not on partial edits, route selection, or background **Leave Now** refreshes); browser Back/Forward steps through previous routes, `?demo=true`, and **Clear** states cleanly without duplicate history entries.
  - Clicking **"Clear"** removes inputs, labels, **Geo Route** overlays/labels, and URL parameters (on `/navigator`), resets **Commute Budget** to `$0`, and sets departure mode to **Leave Now**; `DateTimePicker` only commits `handleDepartureChange` on confirm/close rather than mid-edit; routing controls collapse cleanly on mobile viewports.
  - Under the Hood (`/under-the-hood`) renders the intro/scope note, all six existing diagrams with explicit non-UI visualization badges/captions, and all six engineering feature cards.
- **Seam 2 — URL Query Parameter Codec (Pure Logic Seam)**: Test the pure route query-parameter serializer/parser across round-trip encoding/decoding, `Leave Now` omitting `departureDttm`, `demo=true` handling, missing or partial parameters, and malformed values to verify graceful per-field fallback to empty/**Leave Now**/`$0` defaults.
- **Prior art**: Follows the frontend verification pattern established in the **Demo Mode** spec (pure utility checks + `next build` / `eslint` + live browser verification, as the frontend does not yet configure a dedicated JS test runner).

## Out of Scope

- Adding an in-memory client-side **Geo Route** handoff store between `/` and `/navigator` (URL query parameters + backend `SlidingTTLCache` are sufficient).
- Implementing scroll-hijacking / "lock on" auto-scrolling behavior on the Overview page.
- Modifying any backend **API Endpoint**, routing engine logic, or `Demo Route` caching behavior.
- Adding new user-facing app features beyond the four documented in `README.md` (deferred to a future grilling ticket).
- Installing or configuring a full frontend test framework (such as Vitest or Playwright) unless requested separately.

## Further Notes

- All existing graph and toll-rate images are already available in the frontend public assets directory and should be reused directly on `/under-the-hood`.
- Domain terminology throughout this spec aligns with `GLOSSARY.md` (**Geo Route**, **Demo Route**, **Demo Mode**, **Commute Budget**, **Budget-Eligible Route**, **GTA Graph**, **407 Toll Graph**, **User Route Graph**, **Connected Graph**, **Leave Now**, **Depart At**, **API Endpoint**).
- No new ADRs or `GLOSSARY.md` entries were required for this feature.
