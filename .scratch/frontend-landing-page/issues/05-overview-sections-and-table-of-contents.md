# 05: Overview Page Content Sections

**What to build:** Complete the Overview (`/`) page with the approved non-technical **The Problem**, **How It Works**, and user-facing **Features** sections with subtle scroll-reveal animations.

**Blocked by:** 04: Overview Page Hero, Visibility-Gated Embedded Map & Full-Screen Handoff

**Status:** ready-for-agent

- [ ] Overview (`/`) renders **The Problem**, **How It Works** (3 simplified non-technical steps), and **Features** (the 4 approved user-facing cards: Budget-Constrained Toll Routing, Live & Predictive Traffic, Smart Search & Current Location, Interactive Route Summaries & Auto-Refresh) using the approved copy with no technical jargon.
- [ ] Sections and feature cards use the semantic theme tokens (`bg-surface`, `border-edge`, `text-ink`, `text-ink-muted`, `--brand` / `--accent` icon accents) and include sleek, subtle CSS/`IntersectionObserver` scroll-reveal and hover transitions that remain legible in both light and dark modes.
- [ ] Production build (`next build`), linting (`eslint`), and live desktop/mobile browser checks in light and dark modes pass.
