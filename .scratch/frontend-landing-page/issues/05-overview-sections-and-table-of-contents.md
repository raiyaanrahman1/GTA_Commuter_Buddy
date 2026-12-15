# 05: Overview Page Content Sections & Desktop/Mobile Table of Contents

**What to build:** Complete the Overview (`/`) page with the approved non-technical **The Problem**, **How It Works**, and user-facing **Features** sections with subtle scroll-reveal animations, alongside a non-overlapping sticky right-rail Table of Contents on desktop and a slim sticky collapsible Table of Contents bar on mobile.

**Blocked by:** 04: Overview Page Hero, Visibility-Gated Embedded Map & Full-Screen Handoff

**Status:** ready-for-agent

- [ ] Overview (`/`) renders **The Problem**, **How It Works** (3 simplified non-technical steps), and **Features** (the 4 approved user-facing cards: Budget-Constrained Toll Routing, Live & Predictive Traffic, Smart Search & Current Location, Interactive Route Summaries & Auto-Refresh) using the approved copy with no technical jargon.
- [ ] Sections and feature cards use the semantic theme tokens (`bg-surface`, `border-edge`, `text-ink`, `text-ink-muted`, `--brand` / `--accent` icon accents) and include sleek, subtle CSS/`IntersectionObserver` scroll-reveal and hover transitions that remain legible in both light and dark modes.
- [ ] On desktop viewports, a sticky Table of Contents (`bg-surface/90 border-edge`) sits in a dedicated right rail alongside the main content without ever overlapping or obscuring page content; section labels remain always visible, highlight the currently active section with `--brand-text` / `--brand-soft` as the user scrolls, use `--accent-text` on hover, and jump smoothly to each section on click.
- [ ] On mobile viewports, a slim sticky collapsible bar (`bg-surface/95 border-edge`) directly below the Navbar displays `"On this page: <Current Section>"` (with active `--brand-text` and hover `--accent-text` states), expands into an inline dropdown of section links on tap, and auto-closes after jumping to a section.
- [ ] Production build (`next build`), linting (`eslint`), and live desktop/mobile browser checks in light and dark modes pass.
