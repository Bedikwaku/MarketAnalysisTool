from dataclasses import dataclass, field
from typing import Protocol

from app.schemas.demo_market import DemoMarketInterval, DemoMarketRange


@dataclass(frozen=True)
class DemoMarketRawBar:
    timestamp: int
    open: float | None
    high: float | None = None
    low: float | None = None
    close: float | None = None
    volume: float | None = None


@dataclass(frozen=True)
class DemoMarketProviderSeries:
    symbol: str
    display_name: str
    currency: str
    provider: str
    bars: list[DemoMarketRawBar]


@dataclass(frozen=True)
class DemoMarketProviderFailure:
    symbol: str
    code: str
    message: str


@dataclass
class DemoMarketProviderResult:
    series: list[DemoMarketProviderSeries] = field(default_factory=list)
    failures: list[DemoMarketProviderFailure] = field(default_factory=list)


class DemoMarketProvider(Protocol):
    def fetch(
        self,
        *,
        symbols: list[str],
        data_range: DemoMarketRange,
        interval: DemoMarketInterval,
    ) -> DemoMarketProviderResult:
        ...
