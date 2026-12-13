# GTA Commuter Buddy engineering guide
GTA Commuter Buddy is an open source, web mapping application that allows users in the Greater Toronto Area (GTA) to find a budget-constrained, time-efficient route using a mix of toll and non-toll roads.

## Tech Stack / Architecture Overview
Backend: Python
- Lightweight REST API layer: Fast API and Redis
- Routing Engine:
    - OSMNx (Open Street Maps for underlying graph)
    - HERE API (for real-time routing and traffic data)
See `docs/backend-architecture` for details

Frontend:
- Framework: Next js (TypeScript, TailwindCSS)
- Package Manager: pnpm
- External Libraries:
    - React MapBox (Mapping Interface and Search suggestions)
    - Mantine (UI Library)

## Documentation
- For general code writing guidance and conventions, see `docs/general-code-conventions.md`
- For frontend-specific code conventions, see `docs/frontend-conventions.md`
- For backend-specific code conventions, see `docs/frontend-conventions.md`
- For a detailed breakdown of the backend architecture, see `docs/backend-architecture.md`
- For a detailed breakdown of the routing engine, see `routing-engine-technical-flow.md`