FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    ENABLE_FILE_LOGGING=false \
    INTERMEDIATE_RESULTS_DIR=/app/routing_engine/intermediate_results \
    MPLCONFIGDIR=/tmp/matplotlib

WORKDIR /app

# Install Python dependencies first to leverage Docker layer caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source and install routing_engine.src non-editably
COPY pyproject.toml .
COPY routing_engine ./routing_engine
COPY api ./api
COPY scripts ./scripts
RUN pip install --no-cache-dir --no-deps .

# Download and SHA-256 verify runtime graph artifacts from Cloudflare R2 at build time
ARG GRAPH_ARTIFACTS_BASE_URL
ARG GRAPH_ARTIFACTS_AUTH_TOKEN=""
RUN python scripts/fetch_graph_artifacts.py \
    --base-url "${GRAPH_ARTIFACTS_BASE_URL}" \
    --auth-token "${GRAPH_ARTIFACTS_AUTH_TOKEN}" \
    --output-dir "${INTERMEDIATE_RESULTS_DIR}"

WORKDIR /app/api

EXPOSE 8000

# Single uvicorn worker is required to share in-memory Route State and DemoRouteCoordinator
CMD ["sh", "-c", "exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1 --proxy-headers --forwarded-allow-ips='*'"]
