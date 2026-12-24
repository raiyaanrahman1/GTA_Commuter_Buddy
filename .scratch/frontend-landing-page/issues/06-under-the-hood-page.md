# 06: Under the Hood Page (Technical Flow & Engineering Features)

**What to build:** Build the `/under-the-hood` page explaining the routing engine's architecture, v1 limitations, pre-loaded road networks, and 5-step per-request **Technical Flow** using the six existing graph and toll-rate visualizations (explicitly marked as under-the-hood visuals rather than actual UI), followed by the six **Engineering Features** cards.

**Blocked by:** 01: Unified Light/Dark Theme, App Shell & Responsive Navbar

**Status:** ready-for-agent

- [ ] `/under-the-hood` opens with the approved architecture intro and explicit v1 scope/limitations note (reduced candidate graph rather than guaranteed global optimum; light vehicles only using official 407 ETR rate charts).
- [ ] The **Technical Flow** section walks through Pre-loaded on Startup (**GTA Graph** and **407 Toll Graph** with side-by-side Before/After images) and all 5 per-request steps (**User Route Graph**, **Connected Graph**, HERE API real-time edge weights, official 407 ETR toll pricing, and Constrained Dijkstra's Algorithm), using `--brand-soft` / `--brand-text` step indicators and `bg-surface border-edge` image frames to render all six existing public visualization images cleanly on desktop and mobile.
- [ ] Every graph visualization carries a prominent, unambiguous badge/caption (styled with `--accent-soft` / `--accent-text`) stating that it is an under-the-hood graph visualization and not actual UI.
- [ ] The **Engineering Features** section displays all six approved technical highlight cards (`bg-surface border-edge text-ink text-ink-muted`: Pre-Loaded In-Memory Road Networks, Sliding TTL Route Cache, Redis-Backed Rate Limiting, Geolocation Accuracy Caching, Custom Mapbox Search UI, and Modular Architecture & Automated Tests).
- [ ] Page styling, image containers, captions, and subtle scroll-reveal animations adapt cleanly to both light and dark modes, and `next build`, `eslint`, and live desktop/mobile browser checks pass.
