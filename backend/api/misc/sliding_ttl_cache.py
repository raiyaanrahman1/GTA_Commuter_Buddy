from typing import Any
from cachetools import TTLCache


class SlidingTTLCache[K, V](TTLCache):
    """TTL cache with sliding expiration on reads and optional pinned entries."""

    def __init__(self, maxsize: int, ttl: float, *args: Any, **kwargs: Any) -> None:
        super().__init__(maxsize=maxsize, ttl=ttl, *args, **kwargs)
        self._pinned: dict[K, V] = {}

    def pin(self, key: K, value: V) -> None:
        """Store an entry that is exempt from TTL expiration and LRU eviction."""
        super().pop(key, None)
        self._pinned[key] = value

    def unpin(self, key: K, *, remove: bool = False) -> None:
        """Remove a key's pinned status, either deleting it or demoting it to normal TTL."""
        value = self._pinned.pop(key, None)
        if value is not None and not remove:
            super().__setitem__(key, value)

    def __contains__(self, key: object) -> bool:
        return key in self._pinned or super().__contains__(key)

    def __getitem__(self, key: K) -> V:
        if key in self._pinned:
            return self._pinned[key]
        value = super().__getitem__(key)
        # Re-insert it to reset the TTL timer and update its place in the eviction queue
        super().__setitem__(key, value)
        return value

    def __setitem__(self, key: K, value: V) -> None:
        if key in self._pinned:
            self._pinned[key] = value
            return
        super().__setitem__(key, value)

    def __delitem__(self, key: K) -> None:
        if key in self._pinned:
            del self._pinned[key]
            return
        super().__delitem__(key)

    def clear(self) -> None:
        self._pinned.clear()
        super().clear()