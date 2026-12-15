import asyncio
from collections.abc import Awaitable, Callable
from datetime import datetime, time, timedelta, timezone
import logging
from typing import Any
from zoneinfo import ZoneInfo

from misc.sliding_ttl_cache import SlidingTTLCache
from misc.types import RouteState
from models.route_models import RouteRequest
from routing_engine.src.build_user_route_graph import RouteGraphBuilder
from services.routing_service import compute_route, get_route_cache_key

logger = logging.getLogger(__name__)

TORONTO_TZ = ZoneInfo("America/Toronto")
TUESDAY_WEEKDAY = 1  # Monday=0, Tuesday=1
DEMO_DEPARTURE_TIME = time(8, 0, 0)

DEMO_ORIGIN: tuple[float, float] = (43.25923426, -79.87042282)
DEMO_DESTINATION: tuple[float, float] = (43.8197574, -79.40029542)
DEMO_BUDGET: float = 4000.0

RETRY_BACKOFF_SECONDS: tuple[int, ...] = (60, 300, 900)


def get_next_demo_departure(now: datetime | None = None) -> datetime:
    """Return the upcoming Tuesday at 08:00:00 America/Toronto, converted to UTC."""
    current = datetime.now(timezone.utc) if now is None else now
    now_toronto = (
        current.replace(tzinfo=TORONTO_TZ)
        if current.tzinfo is None
        else current.astimezone(TORONTO_TZ)
    )

    days_ahead = (TUESDAY_WEEKDAY - now_toronto.weekday()) % 7
    target_date = now_toronto.date() + timedelta(days=days_ahead)
    candidate = datetime.combine(target_date, DEMO_DEPARTURE_TIME, tzinfo=TORONTO_TZ)

    if now_toronto >= candidate:
        target_date += timedelta(days=7)
        candidate = datetime.combine(target_date, DEMO_DEPARTURE_TIME, tzinfo=TORONTO_TZ)

    return candidate.astimezone(timezone.utc)


class DemoRouteCoordinator:
    """Manages background warm-up and weekly Tuesday 8:00 AM refresh of the Demo Route."""

    def __init__(
        self,
        builder: RouteGraphBuilder,
        route_cache: SlidingTTLCache[str, RouteState],
        compute_fn: Callable[
            [RouteRequest, RouteGraphBuilder, SlidingTTLCache[str, RouteState]], Any
        ] = compute_route,
        now_fn: Callable[[], datetime] = lambda: datetime.now(timezone.utc),
        sleep_fn: Callable[[float], Awaitable[None]] = asyncio.sleep,
    ) -> None:
        self._builder = builder
        self._route_cache = route_cache
        self._compute_fn = compute_fn
        self._now_fn = now_fn
        self._sleep_fn = sleep_fn
        self._current_key: str | None = None

    async def refresh_once(self) -> str:
        """Compute the current Demo Route, pin it in cache, and remove any prior Demo Route."""
        departure_dttm = get_next_demo_departure(self._now_fn())
        request = RouteRequest(
            origin=DEMO_ORIGIN,
            destination=DEMO_DESTINATION,
            departure_dttm=departure_dttm,
            budget=DEMO_BUDGET,
        )
        new_key = get_route_cache_key(request)

        await asyncio.to_thread(self._compute_fn, request, self._builder, self._route_cache)
        self._route_cache.pin(new_key, self._route_cache[new_key])

        if self._current_key is not None and self._current_key != new_key:
            self._route_cache.unpin(self._current_key, remove=True)

        self._current_key = new_key
        return new_key

    async def warm_with_retries(self) -> bool:
        """Attempt to refresh the Demo Route with up to 3 backoff retries per week."""
        for attempt in range(len(RETRY_BACKOFF_SECONDS) + 1):
            try:
                await self.refresh_once()
                return True
            except asyncio.CancelledError:
                raise
            except Exception as exc:
                if attempt < len(RETRY_BACKOFF_SECONDS):
                    delay = RETRY_BACKOFF_SECONDS[attempt]
                    logger.warning(
                        "Demo Route refresh attempt %d failed (%s); retrying in %ds",
                        attempt + 1,
                        exc,
                        delay,
                    )
                    await self._sleep_fn(delay)
                else:
                    logger.error(
                        "Demo Route refresh failed after %d retries (%s); unpinning stale entry",
                        len(RETRY_BACKOFF_SECONDS),
                        exc,
                    )

        if self._current_key is not None:
            self._route_cache.unpin(self._current_key, remove=False)
            self._current_key = None
        return False

    async def run_forever(self) -> None:
        """Warm the Demo Route on startup, then refresh at each Tuesday 8:00 AM rollover."""
        await self.warm_with_retries()
        while True:
            next_rollover = get_next_demo_departure(self._now_fn())
            while self._now_fn() < next_rollover:
                wait_seconds = (next_rollover - self._now_fn()).total_seconds()
                if wait_seconds > 0:
                    await self._sleep_fn(wait_seconds)
            await self.warm_with_retries()
