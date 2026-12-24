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
- For a detailed breakdown of the frontend architecture, and a detailed explanation of how to manage state and hooks in the application, see `docs/frontend-architecture.md`
- For backend-specific code conventions, see `docs/backend-conventions.md`
- For a detailed breakdown of the backend architecture, see `docs/backend-architecture.md`
- For a detailed breakdown of the routing engine, see `routing-engine-technical-flow.md`

## Agent skills

### Issue tracker

Issues and specs are tracked as local markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the default five-label triage vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at the repo root, created lazily). See `docs/agents/domain.md`.
