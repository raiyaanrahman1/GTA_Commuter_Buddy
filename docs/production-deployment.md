# Production Deployment Guide (Vercel + Railway + Cloudflare R2)

This guide covers provisioning and deploying GTA Commuter Buddy using the split PaaS architecture recorded in [ADR 0001](adr/0001-deployment-architecture.md):

- **Cloudflare R2**: hosts the 4 prebuilt runtime graph artifacts (~39.5 MB) downloaded and SHA-256 verified during the backend Docker build.
- **Railway**: hosts the single-worker Dockerized FastAPI backend (`api.<yourdomain>`) and private-networked Redis.
- **Vercel**: hosts the Next.js frontend (`<yourdomain>` and `www.<yourdomain>`).

---

## 1. Cloudflare R2 (Runtime Graph Artifacts)

1. Create an R2 bucket (e.g., `gta-commuter-buddy-artifacts`).
2. Upload the following 4 files from `backend/routing_engine/intermediate_results/` to the bucket root (do **not** upload the unused 121 MB `407_graph.graphml`):

   | File | Expected SHA-256 |
   | --- | --- |
   | `full_toll_graph.graphml` | `2e599e8c9d07b13e86067cd608429972628122dcc229de26f215f8376e8fa3ca` |
   | `major_intersections.graphml` | `ea46b58fb2d36b956bdf6e6254d6133cf0d1fe0ed0fd869191a1ff73da9dbf09` |
   | `major_intersections_simplified.graphml` | `ef52b8d358fb26d7c7665505b79ff16b4771452399b7c78cbe44d3efea4da339` |
   | `intersection_simplification_mapping.json` | `b701b5f9a5ed8af9ac21a9d9e8f3f9bfa6e0c497dfe8c3c9cedb7c78bb8f16e4` |

3. Enable read access for Docker builds via either:
   - **R2 Public Development URL** (`https://pub-<id>.r2.dev`) or a **Custom Domain** attached to the bucket, or
   - A **Cloudflare Worker** in front of the bucket requiring a Bearer token (pass the token via `GRAPH_ARTIFACTS_AUTH_TOKEN`).

> The Docker build runs `backend/scripts/fetch_graph_artifacts.py`, which fails the build loudly if any artifact is missing or fails SHA-256 verification.

---

## 2. Railway (FastAPI Backend + Redis)

1. Create a new Railway project and add a **Redis** service.
2. Add a second service from your GitHub repository:
   - **Root Directory**: `backend` (Railway automatically detects `backend/Dockerfile` and `backend/.dockerignore`).
   - **Resources**: always-on with **≥ 1 GB RAM** (to hold the preloaded **GTA Graph**, **407 Toll Graph**, and in-memory **Route State** cache).
   - **Replicas / Workers**: keep at **1 replica** (the `Dockerfile` runs a single `uvicorn` worker with `--workers 1 --proxy-headers --forwarded-allow-ips='*'`).
3. Configure **Variables** on the Backend service (Railway passes service variables as Docker `ARG`s and runtime `ENV`s):

   | Variable | Value | Notes |
   | --- | --- | --- |
   | `GRAPH_ARTIFACTS_BASE_URL` | `https://pub-<id>.r2.dev` (or your R2 custom domain) | Used at Docker build time to fetch the 4 graph files |
   | `GRAPH_ARTIFACTS_AUTH_TOKEN` | *(optional)* | Set only if your R2 endpoint requires a `Bearer` token |
   | `REDIS_URL` | `${{Redis.REDIS_URL}}` | Private Railway Redis connection string |
   | `HERE_API_KEY` | `<your-here-api-key>` | HERE Routing API key |
   | `ALLOWED_ORIGINS` | `https://<yourdomain>,https://www.<yourdomain>` | Comma-separated CORS allowlist |
   | `ENABLE_FILE_LOGGING` | `false` | Disables disk log files; streams logs to stdout/stderr only |

4. Configure **Deploy -> Healthcheck Path**: `/api/health`.
5. Under **Settings -> Networking -> Custom Domain**, attach `api.<yourdomain>` and note the CNAME target provided by Railway.

---

## 3. Vercel (Next.js Frontend)

1. Import the GitHub repository in Vercel and set **Root Directory** to `frontend`.
2. Configure **Environment Variables** (Production):

   | Variable | Value |
   | --- | --- |
   | `NEXT_PUBLIC_API_URL` | `https://api.<yourdomain>` |
   | `NEXT_PUBLIC_MAPBOX_TOKEN` | `<your-mapbox-public-token>` |

3. Under **Settings -> Domains**, attach `<yourdomain>` (apex) and `www.<yourdomain>`.

---

## 4. DNS Cutover & Verification

Add the DNS records provided by Vercel and Railway at your DNS provider:

- `<yourdomain>` (apex): Vercel `A` / `ALIAS` record
- `www.<yourdomain>`: Vercel `CNAME` record
- `api.<yourdomain>`: Railway `CNAME` record

### Post-Deploy Verification Checklist

1. **Health check**: `curl -i https://api.<yourdomain>/api/health` returns `200 OK` with `{"status":"ok"}`.
2. **CORS**: Requests from `https://<yourdomain>` receive `Access-Control-Allow-Origin: https://<yourdomain>`; requests from an unauthorized origin do not.
3. **Demo Mode**: Loading `https://<yourdomain>/navigator` loads the pre-warmed **Demo Route** without cold-start delay.
4. **Route State cache**: Adjusting the **Commute Budget** slider returns updated **Geo Route** results quickly from process memory.
5. **Logs**: Railway logs stream to stdout with no local disk log files created.
