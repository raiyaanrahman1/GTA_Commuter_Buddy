# 04: Overview Page Hero, Visibility-Gated Embedded Map & Full-Screen Handoff

**What to build:** Build the stacked Hero section on `/` featuring the approved tagline, description, `"Try It Out"` and `"View GitHub"` buttons, and a framed interactive map starting in **Demo Mode** whose **Demo Route** polyline animation waits until the map is at least 75% visible in the viewport, paired with a **Full Screen** overlay button that opens `/navigator?demo=true` when untouched, `/navigator?...` when trip options are modified, or bare `/navigator` when cleared.

**Blocked by:** 01: Unified Light/Dark Theme, App Shell & Responsive Navbar; 02: Theme-Aware Map Overlays, Mapbox Basemap & Collapsible Mobile Controls; 03a: Prop-Driven Demo Mode & Navigator Entry-Point Behavior; 03b: Clear All Action on Routing Options Card; 03c: Departure Picker Commit on Confirm or Close; 03d: Navigator URL Query Parameter Sync & History Navigation

**Status:** ready-for-agent

- [ ] The Overview (`/`) Hero renders a centered stacked layout directly on the `.bg-app-backdrop` canvas (no outer card) with the approved tagline (*"Faster GTA commutes, without blowing your toll budget."*), approved description, `"Try It Out"` primary CTA (`bg-brand` / `hover:bg-brand-hover`) linking to `/navigator?demo=true` (opening `/navigator` in **Demo Mode**), and `"View GitHub"` secondary surface button (`bg-surface border-edge text-ink hover:bg-surface-elevated`) linking to `https://github.com/raiyaanrahman1/GTA_Commuter_Buddy`.
- [ ] Below the Hero copy, a framed full-width interactive map (`bg-surface border-edge` frame) renders with `demoMode` enabled and a responsive height cap (such as `min(600px, 75vh)`) so the 75% visibility threshold is reachable on shorter laptop and mobile screens.
- [ ] The embedded map's **Demo Route** polyline animation does not start until the map container is at least 75% visible in the viewport (via `IntersectionObserver`), with no scroll-hijacking or auto-scrolling.
- [ ] A **Full Screen** button overlaid on the embedded map (styled with `bg-surface/90 border-edge text-ink`) navigates to:
  - `/navigator?demo=true` (**Demo Mode**) if the user has neither modified any trip options (origin, destination, **Commute Budget**, **Leave Now** / **Depart At**, or departure date/time) nor clicked **Clear** since load (map panning/zooming, toggling the mobile controls card, and selecting a different **Geo Route** do not count as trip-option edits, and the modified state is sticky until **Clear** even if a value is changed back);
  - bare `/navigator` (empty, without **Demo Mode**) if the user clicked **Clear** on the Hero map and has not entered new trip inputs afterward; or
  - `/navigator?...` with the current trip inputs encoded in the URL query string (**even if not all trip inputs have been filled in yet**, including new inputs entered after clicking **Clear**) whenever the user has modified trip options on the Hero map, displaying the matching **Geo Route** on `/navigator` when both coordinates are present.
- [ ] All Hero elements adapt cleanly to light and dark mode on desktop and mobile viewports, and `next build`, `eslint`, and live browser checks pass.
