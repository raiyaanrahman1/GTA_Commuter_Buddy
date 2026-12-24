# Deployment Architecture: Split PaaS with Single-Worker FastAPI and R2 Graph Artifacts

We are deploying GTA Commuter Buddy as a split PaaS setup: the Next.js frontend on **Vercel** (apex and `www` custom domain) and the Dockerized FastAPI backend plus private-networked Redis on **Railway** (`api.` subdomain, always-on with ≥1 GB RAM), with the four prebuilt runtime graph artifacts (~39.5 MB) stored in **Cloudflare R2** and downloaded at Docker build time (checksummed). The backend keeps its existing `pyproject.toml` packaging layout (`pip install .` non-editable + `WORKDIR /app/api`) and runs as a **single `uvicorn` worker**, with Redis used strictly for `slowapi` rate limiting.

## Considered Options

- **All-in-one PaaS (Railway for frontend, backend, and Redis)**: simpler billing/dashboard, but gives up Vercel's Next.js-native CDN and preview deploy workflow.
- **Single VPS with Docker Compose**: lowest cost per GB of RAM and straightforward local disk persistence, but shifts OS patching, TLS, firewalling, and deploy automation onto the maintainer.
- **Rebuilding OSMnx graphs on server startup**: `download_initial_graph` and `get_simplified_gta_graph_network` are offline scripts; running them at startup would be slow, RAM-heavy, vulnerable to public Overpass API rate limits, and lost on every redeploy without a persistent volume.
- **Committing the ~39.5 MB graph artifacts to Git (or Git LFS)**: fewer moving parts than object storage, but bloats repository history with generated data.
- **AWS S3 instead of Cloudflare R2**: slightly stronger resume signal, but requires more initial IAM/policy/billing-alarm setup than R2's S3-compatible API with $0 egress.
- **Multi-worker `uvicorn`**: incompatible with the current architecture because `Route State` lives in an in-memory `SlidingTTLCache` and `DemoRouteCoordinator` runs in the FastAPI `lifespan` per process.

## Consequences

- **No cold-start graph rebuilds**: baking the R2 artifacts into the Docker image keeps startup fast and shields deploys from transient R2 or Overpass outages.
- **Hardcoded localhost config must be parameterized**: `REDIS_URL`, `ALLOWED_ORIGINS`, `ENABLE_FILE_LOGGING`, and `NEXT_PUBLIC_API_URL` need environment variable support, while keeping localhost defaults for local development.
- **Container logging must go to stdout**: `setup_logger.py` creates four unrotated file handlers per startup (which grew to 1.6 GB locally), so file logging must be disabled in production via `ENABLE_FILE_LOGGING=false`.
- **Rate limiting behind Railway's proxy**: `uvicorn` must run with `--proxy-headers --forwarded-allow-ips="*"`, and `limiter.py` must extract the proxy-appended client IP rather than trusting a spoofable client-supplied header, with the `1000/month` global Redis quota remaining as the hard backstop for HERE API usage.
- **Future scaling boundary**: moving beyond a single `uvicorn` worker will require externalizing `Route State` out of process memory and coordinating `DemoRouteCoordinator` across workers.
