import time
import unittest

from misc.sliding_ttl_cache import SlidingTTLCache


class TestSlidingTTLCachePinning(unittest.TestCase):
    def test_pinned_entry_survives_ttl_and_maxsize_eviction(self) -> None:
        cache: SlidingTTLCache[str, str] = SlidingTTLCache(maxsize=2, ttl=0.05)
        cache.pin("demo", "pinned_value")

        # Exceed maxsize=2 with unpinned entries
        cache["a"] = "1"
        cache["b"] = "2"
        cache["c"] = "3"

        # Wait past TTL
        time.sleep(0.08)

        self.assertIn("demo", cache)
        self.assertEqual(cache["demo"], "pinned_value")
        self.assertNotIn("a", cache)
        self.assertNotIn("b", cache)
        self.assertNotIn("c", cache)

    def test_unpinned_entry_expires_via_ttl(self) -> None:
        cache: SlidingTTLCache[str, str] = SlidingTTLCache(maxsize=2, ttl=0.05)
        cache.pin("demo", "pinned_value")
        cache.unpin("demo")

        self.assertIn("demo", cache)
        time.sleep(0.08)
        self.assertNotIn("demo", cache)

    def test_clear_removes_pinned_and_unpinned_entries(self) -> None:
        cache: SlidingTTLCache[str, str] = SlidingTTLCache(maxsize=2, ttl=60)
        cache.pin("demo", "pinned_value")
        cache["a"] = "1"

        cache.clear()

        self.assertNotIn("demo", cache)
        self.assertNotIn("a", cache)


if __name__ == "__main__":
    unittest.main()
