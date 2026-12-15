# 02: Theme-Aware Map Overlays, Mapbox Basemap & Collapsible Mobile Controls

**What to build:** Make the interactive map experience fully adaptable to light and dark mode—updating both its UI overlays and the Mapbox basemap—and make the routing options card collapsible on mobile viewports so the map remains usable and legible on phones as well as desktops.

**Blocked by:** 01: Unified Light/Dark Theme, App Shell & Responsive Navbar

**Status:** ready-for-agent

- [ ] All map UI overlays (routing options card, origin/destination search inputs and suggestion dropdowns, **Commute Budget** controls, departure selector, **Geo Route** selector list, route labels, and loading/error states) adapt cleanly to both light and dark modes with legible contrast.
- [ ] Switching the Navbar color-scheme toggle dynamically updates the Mapbox basemap between `dark-v11` (dark mode) and `streets-v12` (light mode) without losing the currently displayed **Geo Route** overlays.
- [ ] On mobile viewports, the routing options card collapses into a compact toggleable control so users can view and pan the map without the card covering the screen, and expands cleanly when tapped.
- [ ] On desktop viewports, the routing options card retains its full expanded layout with no horizontal overflow or visual regressions.
- [ ] Production build (`next build`), linting (`eslint`), and live desktop/mobile browser checks in both light and dark modes pass.
