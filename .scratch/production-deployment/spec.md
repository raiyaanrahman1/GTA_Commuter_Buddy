# Production Deployment (Vercel + Railway + Cloudflare R2)

Status: ready-for-agent

## Problem Statement

GTA Commuter Buddy currently runs only in local development because of hardcoded localhost endpoints, gitignored runtime graph files required on startup, unrotated file-based logging that fills disk, missing containerization/healthcheck support, and proxy-unsafe rate limiting. As the developer, I want to deploy the Next.js frontend and FastAPI + Redis backend to production on a custom domain with a modest always-on budget (~$5–15/month), reliable cold starts, and clean separation of static graph artifacts from the Git repository.

## Solution

Prepare the application for a split PaaS deployment documented in `docs/adr/0001-deployment-architecture.md`:
- Next.js frontend hosted on **Vercel** (apex and `www` custom domain).
- Dockerized FastAPI backend and private-networked Redis hosted on **Railway** (`api.` custom subdomain, always-on with ≥1 GB RAM, single `uvicorn` worker).
- Four prebuilt runtime graph artifacts (~39.5 MB) for the **GTA Graph** and **407 Toll Graph** hosted in **Cloudflare R2** and downloaded + checksum-verified at Docker build time.
- Environment-driven configuration with local defaults preserved, stdout-only logging in production, a lightweight health check **API Endpoint**, and proxy-safe per-IP rate limiting backed by the existing `1000/month` global Redis quota.

## User Stories

1. As a commuter visiting the custom domain, I want the Next.js web app to load over HTTPS from Vercel and communicate with the production FastAPI backend over HTTPS on the `api.` subdomain, so that I can compute **Geo Route** recommendations reliably.
2. As a commuter in production, I want the **Demo Route** to remain pre-warmed by a single backend worker, so that **Demo Mode** loads immediately without cold-start latency or duplicate HERE API calls.
3. As a commuter adjusting my **Commute Budget**, I want subsequent requests to hit the shared in-memory **Route State** cache on the backend, so that slider updates feel instantaneous.
4. As an operator deploying the backend, I want the Docker build to exclude local development bloat (`venv`, `logs`, `cache`, unused full OSMnx graph dumps, `.env`, build artifacts), so that builds are fast and images stay lean.
5. As an operator deploying the backend, I want the backend container to install the `routing_engine.src` package cleanly (non-editable) and run with the API directory as working directory, so that both engine and API imports resolve without restructuring the codebase.
6. As an operator deploying the backend, I want the four required **GTA Graph** and **407 Toll Graph** artifacts downloaded from Cloudflare R2 and SHA-256 verified during the Docker build, so that production never depends on public Overpass API rebuilds or live R2 availability at container startup.
7. As an operator deploying the backend, I want the build to fail loudly if any required graph artifact is missing or fails checksum verification, so that corrupted or incomplete images never reach production.
8. As an operator configuring environments, I want `REDIS_URL`, `ALLOWED_ORIGINS`, and `ENABLE_FILE_LOGGING` configurable via environment variables on the backend while keeping local defaults intact, so that local development continues working with zero extra setup.
9. As an operator configuring the frontend, I want `NEXT_PUBLIC_API_URL` configurable via environment variable while defaulting to localhost in development, so that the same codebase runs locally and on Vercel.
10. As an operator monitoring production, I want a lightweight `GET /api/health` **API Endpoint** that returns HTTP `200`, so that Railway health checks can verify the backend is ready to receive traffic after loading the graphs.
11. As an operator protecting container disk space, I want file-based logging disabled when `ENABLE_FILE_LOGGING=false` in production so logs stream only to stdout/stderr, while keeping local file logging available by default.
12. As an operator protecting HERE API usage limits, I want the rate limiter behind Railway's reverse proxy to identify clients using the proxy-appended IP rather than a spoofable client-prepended `X-Forwarded-For` header, while retaining the `1000/month` global Redis quota as a hard backstop.
13. As an operator enforcing browser security, I want CORS restricted to the configured `ALLOWED_ORIGINS` (the production custom domain in production), so that unauthorized origins cannot make cross-origin requests to the API.
14. As a developer maintaining the project, I want the deployment architecture decision recorded in an ADR, so that future contributors understand why we use split PaaS, a single worker, and R2-backed build-time artifacts.

## Implementation Decisions

- **Deployment topology & ADR alignment**: Follow the split PaaS architecture captured in `docs/adr/0001-deployment-architecture.md` (Vercel for Next.js, Railway for FastAPI + Redis, Cloudflare R2 for runtime graph artifacts, single `uvicorn` worker).
- **Backend environment configuration**: Parameterize the Redis URI (used by both the pre-flight Redis ping and the rate limiter) via `REDIS_URL` defaulting to `redis://localhost:6379/0`. Parameterize CORS allowed origins via comma-separated `ALLOWED_ORIGINS` defaulting to `http://localhost:3000`. Keep `HERE_API_KEY` read from the environment.
- **Health check endpoint**: Add a `GET /health` handler on the API router (exposed at `/api/health`) returning HTTP `200` with a minimal JSON status body, exempt from rate limiting.
- **Production logging toggle**: Gate the four file log handlers in the logging setup behind `ENABLE_FILE_LOGGING` (defaulting to enabled locally and set to `false` in production). When disabled, do not create log directories or files; emit logs only to the console/stdout stream handler.
- **Proxy-safe rate limiting**: Run `uvicorn` with `--proxy-headers --forwarded-allow-ips="*"` and update the rate limiter key function to extract the proxy-appended client IP (rightmost entry of `X-Forwarded-For` when present, falling back to the direct client address) so a spoofed client-supplied prefix cannot bypass per-IP rate limits. Keep the `1000/month` global Redis quota intact.
- **Container packaging & build-time graph artifacts**:
  - Provide a `.dockerignore` excluding local virtualenvs, logs, OSMnx cache, `intermediate_results/`, `.env`, egg-info, and `__pycache__`.
  - Provide a `Dockerfile` that installs Python dependencies, runs a non-editable package install of the backend project so `routing_engine.src` is importable, fetches the four required runtime graph files from Cloudflare R2 using build-time credentials/URLs, verifies their SHA-256 checksums (failing the build on mismatch), sets the working directory to the API folder, and runs a single `uvicorn` worker bound to `0.0.0.0:$PORT`.
- **Frontend API URL configuration**: Replace the hardcoded localhost fetch URL in the route-fetching hook with `process.env.NEXT_PUBLIC_API_URL` (falling back to `http://localhost:8000`).
- **Platform setup (manual operator steps)**: Document the required Railway, Vercel, Cloudflare R2, and DNS configuration values cleanly so the operator can provision services and cut over the custom domain.

## Testing Decisions

- **Good test principles**: Test external behavior (HTTP responses, headers, emitted handlers/files, build/startup outcomes) rather than internal implementation details. Follow existing `unittest` conventions in the backend test suite.
- **FastAPI app / HTTP seam (`create_app` + `TestClient`)**:
  - Verify `GET /api/health` returns `200 OK` with expected JSON payload.
  - Verify CORS headers allow origins listed in `ALLOWED_ORIGINS` and deny unlisted origins.
  - Verify `REDIS_URL` is respected from the environment for pre-flight verification and limiter initialization.
  - Verify the rate-limiter client IP key function selects the proxy-appended IP when `X-Forwarded-For` contains a spoofed client-prepended IP, and falls back to the direct client address when the header is absent.
- **Logger setup seam (`setup_logging`)**:
  - Verify `ENABLE_FILE_LOGGING=false` attaches only the console/stdout handler and creates no log directories or files.
  - Verify the default (`true`) continues creating file handlers.
- **Container & artifact verification seam (`docker build` + container smoke test)**:
  - Verify `.dockerignore` excludes local bloat (`venv/`, `logs/`, `cache/`, unused `407_graph.graphml`).
  - Verify non-editable install exposes `routing_engine.src` with `WORKDIR /app/api`.
  - Verify build-time checksum verification fails on tampered or missing graph artifacts.
  - Verify the built container starts with a single `uvicorn` worker and responds `200` on `/api/health`.
- **Frontend API URL seam (`NEXT_PUBLIC_API_URL`)**:
  - Verify the frontend builds and type-checks cleanly (`pnpm build`) and resolves the route **API Endpoint** from `NEXT_PUBLIC_API_URL` with localhost fallback.
- **Prior art**: Existing backend `unittest` modules (`test_routing_service.py`, `test_demo_route_service.py`, `test_sliding_ttl_cache.py`).

## Out of Scope

- Refactoring Python imports or restructuring `routing_engine.src` / `backend/api/` packaging.
- Horizontal scaling to multiple `uvicorn` workers or externalizing `Route State` from process memory to Redis.
- Running `download_initial_graph` or `get_simplified_gta_graph_network` on the production server or automating OSMnx graph refreshes.
- CI/CD pipelines beyond Vercel and Railway's native Git deploy integrations.
- Observability stacks beyond platform stdout logs and Railway health checks (e.g., Sentry dashboards, OpenTelemetry).

## Further Notes

Runtime graph artifacts to upload to Cloudflare R2 and their computed SHA-256 checksums:

- `full_toll_graph.graphml` (`2e599e8c9d07b13e86067cd608429972628122dcc229de26f215f8376e8fa3ca`)
- `major_intersections.graphml` (`ea46b58fb2d36b956bdf6e6254d6133cf0d1fe0ed0fd869191a1ff73da9dbf09`)
- `major_intersections_simplified.graphml` (`ef52b8d358fb26d7c7665505b79ff16b4771452399b7c78cbe44d3efea4da339`)
- `intersection_simplification_mapping.json` (`b701b5f9a5ed8af9ac21a9d9e8f3f9bfa6e0c497dfe8c3c9cedb7c78bb8f16e4`)

Total runtime artifact size is ~39.5 MB (excluding the unused 121 MB `407_graph.graphml`).
