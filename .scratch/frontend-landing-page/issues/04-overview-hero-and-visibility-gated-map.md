# 04: Overview Page Hero, Visibility-Gated Embedded Map & Full-Screen Handoff

**What to build:** Build the stacked Hero section on `/` featuring the approved tagline, description, `"Try It Out"` and `"View GitHub"` buttons, and a framed interactive map starting in **Demo Mode** whose **Demo Route** polyline animation waits until the map is at least 75% visible in the viewport, paired with a **Full Screen** overlay button that carries the current trip state to `/navigator` via URL query parameters.

**Blocked by:** 01: Unified Light/Dark Theme, App Shell & Responsive Navbar; 02: Theme-Aware Map Overlays, Mapbox Basemap & Collapsible Mobile Controls; 03: Prop-Driven Demo Mode, Clear All Action & Navigator URL Query State

**Status:** ready-for-agent

- [ ] The Overview (`/`) Hero renders a centered stacked layout directly on the `.bg-app-backdrop` canvas (no outer card) with the approved tagline (*"Faster GTA commutes, without blowing your toll budget."*), approved description, `"Try It Out"` primary CTA (`bg-brand` / `hover:bg-brand-hover`) linking to `/navigator`, and `"View GitHub"` secondary surface button (`bg-surface border-edge text-ink hover:bg-surface-elevated`) linking to `https://github.com/raiyaanrahman1/GTA_Commuter_Buddy`.
- [ ] Below the Hero copy, a framed full-width interactive map (`bg-surface border-edge` frame) renders with `demoMode` enabled and a responsive height cap (such as `min(600px, 75vh)`) so the 75% visibility threshold is reachable on shorter laptop and mobile screens.
- [ ] The embedded map's **Demo Route** polyline animation does not start until the map container is at least 75% visible in the viewport (via `IntersectionObserver`), with no scroll-hijacking or auto-scrolling.
- [ ] A **Full Screen** button overlaid on the embedded map (styled with `bg-surface/90 border-edge text-ink`) navigates to `/navigator` with the current trip inputs (including any user edits to origin, destination, **Commute Budget**, departure mode/time, or selected **Geo Route**) encoded in the URL query string, displaying the matching **Geo Route** on `/navigator`.
- [ ] All Hero elements adapt cleanly to light and dark mode on desktop and mobile viewports, and `next build`, `eslint`, and live browser checks pass.
