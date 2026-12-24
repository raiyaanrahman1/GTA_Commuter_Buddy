import asyncio
from contextlib import asynccontextmanager
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routing_engine.src.build_user_route_graph import RouteGraphBuilder
from typing import AsyncGenerator, TypedDict
import uvicorn
from slowapi.errors import RateLimitExceeded
import redis
import sys

from routes.routes import router
from misc.sliding_ttl_cache import SlidingTTLCache
from misc.types import RouteState
from misc.limiter import limiter, custom_rate_limit_handler, get_redis_url
from services.demo_route_service import DemoRouteCoordinator

DEFAULT_ALLOWED_ORIGINS = "http://localhost:3000"

def get_allowed_origins() -> list[str]:
    raw_origins = os.getenv("ALLOWED_ORIGINS") or DEFAULT_ALLOWED_ORIGINS
    origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
    return origins or [DEFAULT_ALLOWED_ORIGINS]

class StateDict(TypedDict):
    route_builder: RouteGraphBuilder
    route_cache: SlidingTTLCache

@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[StateDict]:
    # Startup
    print("Loading route graph into memory...")
    route_graph_builder = RouteGraphBuilder()
    TTL = 300  # 5 minutes
    route_cache: SlidingTTLCache[str, RouteState] = SlidingTTLCache(maxsize=100, ttl=TTL)
    demo_coordinator = DemoRouteCoordinator(route_graph_builder, route_cache)
    demo_task = asyncio.create_task(demo_coordinator.run_forever())

    # Note: passing in state variables directly into yield makes them only accessible in requests
    # They become merged into every request, but they are part of the request state, not the app state
    try:
        yield {
            'route_builder': route_graph_builder,
            'route_cache': route_cache,
        }
    finally:
        # Shutdown
        print("Shutting down and cleaning up resources...")
        demo_task.cancel()
        await asyncio.gather(demo_task, return_exceptions=True)
        route_cache.clear()

def verify_redis_connection(uri: str) -> None:
    """Verifies Redis is running synchronously before creating the FastAPI instance."""
    print("===== Pre-Flight Infrastructure Checks =====")
    print("Checking Redis server status...")
    
    # Use standard redis client with a strict 2-second timeout
    client = redis.from_url(uri, socket_timeout=2.0)
    try:
        client.ping()
        print("✔ Redis connection verified successfully!")
        print("============================================\n")
    except Exception as e:
        print("\n❌ ERROR: Could not connect to the Redis server.")
        print("Please verify that your Redis server is running locally.")
        print("Run 'src/redis-server' or 'redis-server' in your terminal, then try again.")
        print(f"Details: {e}\n")
        # Exit safely before any ASGI server code begins execution
        sys.exit(1)

def create_app() -> FastAPI:
    verify_redis_connection(get_redis_url())
    app = FastAPI(
        title="GTA Commuter Buddy API",
        version="1.0.0",
        lifespan=lifespan
    )

    app.state.limiter = limiter
    app.add_exception_handler(
        RateLimitExceeded,
        custom_rate_limit_handler # type: ignore
    )

    # Register API routes
    app.include_router(router, prefix="/api")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=get_allowed_origins(),
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    return app

app = create_app()

if __name__ == "__main__":
    uvicorn.run(
        "main:app", 
        host="127.0.0.1", 
        port=8000, 
        reload=True,
        reload_dirs=[".", "../routing_engine/src"] # Watch both directories
    )