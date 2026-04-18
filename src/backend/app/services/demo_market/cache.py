from collections.abc import Callable
from time import monotonic

from app.schemas.demo_market import DemoMarketSeriesPayload


class DemoMarketResponseCache:
    def __init__(
        self,
        *,
        ttl_seconds: float = 30.0,
        clock: Callable[[], float] = monotonic,
    ) -> None:
        self.ttl_seconds = ttl_seconds
        self.clock = clock
        self._entries: dict[tuple, tuple[float, DemoMarketSeriesPayload]] = {}

    def get(self, key: tuple) -> DemoMarketSeriesPayload | None:
        entry = self._entries.get(key)
        if entry is None:
            return None

        expires_at, payload = entry
        if self.clock() >= expires_at:
            self._entries.pop(key, None)
            return None

        return payload.model_copy(deep=True)

    def set(self, key: tuple, payload: DemoMarketSeriesPayload) -> None:
        expires_at = self.clock() + self.ttl_seconds
        self._entries[key] = (expires_at, payload.model_copy(deep=True))
