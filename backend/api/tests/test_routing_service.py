from datetime import datetime, timezone
import unittest
from zoneinfo import ZoneInfo

from models.route_models import RouteRequest
from services.routing_service import get_route_cache_key


class TestGetRouteCacheKey(unittest.TestCase):
    def test_toronto_and_utc_same_instant_produce_identical_key(self) -> None:
        toronto_dt = datetime(2026, 12, 15, 8, 0, 0, tzinfo=ZoneInfo("America/Toronto"))
        utc_dt = datetime(2026, 12, 15, 13, 0, 0, tzinfo=timezone.utc)

        req_toronto = RouteRequest(
            origin=(43.25923426, -79.87042282),
            destination=(43.8197574, -79.40029542),
            departure_dttm=toronto_dt,
            budget=4000,
        )
        req_utc = RouteRequest(
            origin=(43.25923426, -79.87042282),
            destination=(43.8197574, -79.40029542),
            departure_dttm=utc_dt,
            budget=4000,
        )

        self.assertEqual(get_route_cache_key(req_toronto), get_route_cache_key(req_utc))


if __name__ == "__main__":
    unittest.main()
