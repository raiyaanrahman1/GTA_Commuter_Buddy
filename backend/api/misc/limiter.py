import os
from fastapi import Request
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from typing import Optional
from contextvars import ContextVar

DEFAULT_REDIS_URL = "redis://localhost:6379/0"

request_ctx: ContextVar[Optional[Request]] = ContextVar("request_ctx", default=None)

def get_redis_url() -> str:
    return os.getenv("REDIS_URL") or DEFAULT_REDIS_URL

def get_client_ip(request: Request) -> str:
    """Extracts the proxy-appended client IP (rightmost X-Forwarded-For entry) with direct IP fallback."""
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        ips = [ip.strip() for ip in forwarded_for.split(",") if ip.strip()]
        if ips:
            return ips[-1]
    return get_remote_address(request)

def is_route_cached(request: Optional[Request] = None) -> bool:
    """Returns True if the route state was already present in the cache."""
    req = request or request_ctx.get()
    if req is None:
        return False
    return getattr(req.state, "is_route_cached", False)

def global_endpoint_counter(request: Request) -> str:
    return "global_monthly_endpoint_quota"

async def custom_rate_limit_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    # Safe attribute navigation to find the window granularity (e.g., "minute", "month")
    granularity_name = None
    if hasattr(exc, "limit") and hasattr(exc.limit, "limit"):
        limit_item = exc.limit.limit # type: ignore
        if hasattr(limit_item, "GRANULARITY"):
            granularity_name = limit_item.GRANULARITY.name

    # Formulate a tailored message based on the breached limit window
    if granularity_name == "minute":
        message = "Too many requests. Please slow down and try again in a minute."
    elif granularity_name == "month":
        message = "You have reached your monthly limit of 1,000 route requests."
    else:
        # Fallback to the default slowapi representation if another limit is hit
        detail = getattr(exc, "detail", "Too many requests")
        message = f"Rate limit exceeded: {detail}"

    return JSONResponse(
        status_code=429,
        content={"error": message, "message": message}
    )

def create_limiter(storage_uri: Optional[str] = None) -> Limiter:
    return Limiter(
        key_func=get_client_ip,
        storage_uri=storage_uri or get_redis_url(),
    )

limiter = create_limiter()
