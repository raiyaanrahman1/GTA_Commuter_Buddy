import asyncio
from datetime import datetime, timedelta, timezone
from typing import Any
import unittest
from zoneinfo import ZoneInfo

from misc.sliding_ttl_cache import SlidingTTLCache
from models.route_models import RouteRequest
from routing_engine.src.build_user_route_graph import RouteGraphBuilder
from services.demo_route_service import (
    DEMO_BUDGET,
    DEMO_DESTINATION,
    DEMO_ORIGIN,
    DemoRouteCoordinator,
    get_next_demo_departure,
)
from services.routing_service import get_route_cache_key

TORONTO_TZ = ZoneInfo("America/Toronto")


def _demo_cache_key(utc_dt: datetime) -> str:
    return f"{DEMO_ORIGIN}:{DEMO_DESTINATION}:{utc_dt}"


def _make_fake_compute(
    calls: list[tuple[tuple[float, float], tuple[float, float], datetime, float]] | None = None,
    should_fail: Any = lambda: False,
) -> Any:
    def fake_compute(
        req: RouteRequest,
        _builder: RouteGraphBuilder,
        target_cache: SlidingTTLCache[str, Any],
    ) -> dict[str, Any]:
        if calls is not None:
            calls.append((req.origin, req.destination, req.departure_dttm, req.budget))
        if should_fail():
            raise RuntimeError("HERE API down")
        key = get_route_cache_key(req)
        target_cache[key] = {"graph": "fake", "best_route_per_budget": {req.budget: {}}}
        return {"data": {"features": []}, "metadata": "TollRoute", "toll_cost": 0.0}

    return fake_compute


class TestGetNextDemoDeparture(unittest.TestCase):
    def test_monday_returns_upcoming_tuesday_8am_toronto_in_utc(self) -> None:
        now = datetime(2026, 12, 14, 9, 25, 0, tzinfo=TORONTO_TZ)
        self.assertEqual(
            get_next_demo_departure(now),
            datetime(2026, 12, 15, 13, 0, 0, tzinfo=timezone.utc),
        )

    def test_tuesday_before_8am_returns_same_day(self) -> None:
        now = datetime(2026, 12, 15, 7, 59, 59, tzinfo=TORONTO_TZ)
        self.assertEqual(
            get_next_demo_departure(now),
            datetime(2026, 12, 15, 13, 0, 0, tzinfo=timezone.utc),
        )

    def test_tuesday_at_8am_rolls_over_to_next_week(self) -> None:
        now = datetime(2026, 12, 15, 8, 0, 0, tzinfo=TORONTO_TZ)
        self.assertEqual(
            get_next_demo_departure(now),
            datetime(2026, 12, 22, 13, 0, 0, tzinfo=timezone.utc),
        )

    def test_wednesday_returns_following_tuesday(self) -> None:
        now = datetime(2026, 12, 16, 10, 0, 0, tzinfo=TORONTO_TZ)
        self.assertEqual(
            get_next_demo_departure(now),
            datetime(2026, 12, 22, 13, 0, 0, tzinfo=timezone.utc),
        )

    def test_dst_spring_forward_keeps_8am_toronto_wall_clock(self) -> None:
        # 2026-03-03 is Tuesday EST (-05:00); DST starts 2026-03-08;
        # next Tuesday 2026-03-10 08:00 EDT (-04:00) is 12:00:00Z.
        now = datetime(2026, 3, 3, 8, 0, 0, tzinfo=TORONTO_TZ)
        self.assertEqual(
            get_next_demo_departure(now),
            datetime(2026, 3, 10, 12, 0, 0, tzinfo=timezone.utc),
        )


class TestDemoRouteCoordinator(unittest.IsolatedAsyncioTestCase):
    async def test_startup_warm_pins_demo_route_and_rollover_replaces_old_key(self) -> None:
        cache: SlidingTTLCache[str, Any] = SlidingTTLCache(maxsize=10, ttl=0.05)
        fake_now = datetime(2026, 12, 14, 9, 0, 0, tzinfo=TORONTO_TZ)
        calls: list[tuple[tuple[float, float], tuple[float, float], datetime, float]] = []

        async def fake_sleep(_seconds: float) -> None:
            return None

        coordinator = DemoRouteCoordinator(
            builder=object(),  # type: ignore[arg-type]
            route_cache=cache,
            compute_fn=_make_fake_compute(calls=calls),
            now_fn=lambda: fake_now,
            sleep_fn=fake_sleep,
        )

        # First warm-up (Monday -> Tuesday Dec 15)
        self.assertTrue(await coordinator.warm_with_retries())
        first_dt = datetime(2026, 12, 15, 13, 0, 0, tzinfo=timezone.utc)
        first_key = _demo_cache_key(first_dt)
        self.assertIn(first_key, cache)
        self.assertEqual(calls[0], (DEMO_ORIGIN, DEMO_DESTINATION, first_dt, DEMO_BUDGET))

        # Advance to Tuesday Dec 15 08:00 Toronto -> rollover to Dec 22
        fake_now = datetime(2026, 12, 15, 8, 0, 0, tzinfo=TORONTO_TZ)
        self.assertTrue(await coordinator.warm_with_retries())
        second_key = _demo_cache_key(datetime(2026, 12, 22, 13, 0, 0, tzinfo=timezone.utc))
        self.assertIn(second_key, cache)
        self.assertNotIn(first_key, cache)

    async def test_failed_refresh_retries_at_most_3_times_with_backoff_and_unpins_stale(self) -> None:
        cache: SlidingTTLCache[str, Any] = SlidingTTLCache(maxsize=10, ttl=0.05)
        fake_now = datetime(2026, 12, 14, 9, 0, 0, tzinfo=TORONTO_TZ)
        sleep_durations: list[float] = []
        should_fail = False
        calls: list[tuple[tuple[float, float], tuple[float, float], datetime, float]] = []

        async def fake_sleep(seconds: float) -> None:
            sleep_durations.append(seconds)

        coordinator = DemoRouteCoordinator(
            builder=object(),  # type: ignore[arg-type]
            route_cache=cache,
            compute_fn=_make_fake_compute(calls=calls, should_fail=lambda: should_fail),
            now_fn=lambda: fake_now,
            sleep_fn=fake_sleep,
        )

        # Warm initially
        self.assertTrue(await coordinator.warm_with_retries())
        stale_key = _demo_cache_key(datetime(2026, 12, 15, 13, 0, 0, tzinfo=timezone.utc))
        self.assertIn(stale_key, cache)

        # Rollover week fails 1 initial + 3 retries = 4 attempts
        calls.clear()
        should_fail = True
        fake_now = datetime(2026, 12, 15, 8, 0, 0, tzinfo=TORONTO_TZ)

        self.assertFalse(await coordinator.warm_with_retries())
        self.assertEqual(len(calls), 4)
        self.assertEqual(sleep_durations, [60, 300, 900])

        # Stale key was unpinned, so it expires after TTL (0.05s)
        await asyncio.sleep(0.08)
        self.assertNotIn(stale_key, cache)

    async def test_run_forever_handles_early_sleep_wakeup_before_rollover(self) -> None:
        cache: SlidingTTLCache[str, Any] = SlidingTTLCache(maxsize=10, ttl=60)
        fake_now = datetime(2026, 12, 15, 7, 59, 0, tzinfo=TORONTO_TZ)
        calls: list[tuple[tuple[float, float], tuple[float, float], datetime, float]] = []
        sleep_count = 0

        async def fake_sleep(seconds: float) -> None:
            nonlocal fake_now, sleep_count
            sleep_count += 1
            if sleep_count == 1:
                # Simulate waking 1 second early (07:59:59)
                fake_now = fake_now + timedelta(seconds=seconds - 1)
            elif sleep_count == 2:
                # Second sleep reaches exact rollover (08:00:00)
                fake_now = fake_now + timedelta(seconds=seconds)
            else:
                raise asyncio.CancelledError

        coordinator = DemoRouteCoordinator(
            builder=object(),  # type: ignore[arg-type]
            route_cache=cache,
            compute_fn=_make_fake_compute(calls=calls),
            now_fn=lambda: fake_now,
            sleep_fn=fake_sleep,
        )

        with self.assertRaises(asyncio.CancelledError):
            await coordinator.run_forever()

        self.assertEqual(len(calls), 2)
        self.assertEqual(calls[0][2], datetime(2026, 12, 15, 13, 0, 0, tzinfo=timezone.utc))
        self.assertEqual(calls[1][2], datetime(2026, 12, 22, 13, 0, 0, tzinfo=timezone.utc))


if __name__ == "__main__":
    unittest.main()
