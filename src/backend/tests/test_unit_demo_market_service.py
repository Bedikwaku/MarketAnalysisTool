from datetime import date, datetime, timezone

import pytest

from app.errors.http_handlers import ApiError
from app.schemas.demo_market import (
    DemoMarketField,
    DemoMarketInterval,
    DemoMarketRange,
    DemoMarketSeriesItem,
    DemoMarketSeriesMetadata,
    DemoMarketSeriesPayload,
)
from app.services.demo_market.cache import DemoMarketResponseCache
from app.services.demo_market.contracts import (
    DemoMarketProviderFailure,
    DemoMarketProviderResult,
    DemoMarketProviderSeries,
    DemoMarketRawBar,
)
from app.services.demo_market.service import DemoMarketSeriesService


def _ts(year: int, month: int, day: int, hour: int = 0) -> int:
    return int(datetime(year, month, day, hour, tzinfo=timezone.utc).timestamp())


class ProviderStub:
    def __init__(self, result: DemoMarketProviderResult) -> None:
        self.result = result
        self.calls = 0

    def fetch(self, *, symbols: list[str], data_range: DemoMarketRange, interval: DemoMarketInterval):
        self.calls += 1
        return self.result


def test_cache_set_get_and_expiry() -> None:
    now = {"value": 100.0}
    cache = DemoMarketResponseCache(ttl_seconds=5.0, clock=lambda: now["value"])

    service = DemoMarketSeriesService(provider=ProviderStub(DemoMarketProviderResult()), cache=cache)
    key = service._cache_key(
        symbols=["SPY"],
        field=DemoMarketField.CLOSE,
        data_range=DemoMarketRange.ONE_MONTH,
        interval=DemoMarketInterval.ONE_DAY,
    )

    payload = DemoMarketSeriesPayload(
        field=DemoMarketField.CLOSE,
        range=DemoMarketRange.ONE_MONTH,
        interval=DemoMarketInterval.ONE_DAY,
        series=[
            DemoMarketSeriesItem(
                symbol="SPY",
                display_name="SPY",
                currency="USD",
                provider="yahoo",
                points=[],
                metadata=DemoMarketSeriesMetadata(
                    requested_field=DemoMarketField.CLOSE,
                    served_field=DemoMarketField.CLOSE,
                    point_count=0,
                    lag_days=0,
                    partial=False,
                ),
            )
        ],
        warnings=[],
    )

    assert cache.get(key) is None

    cache.set(key, payload)

    assert cache.get(key) is not None
    now["value"] = 106.0
    assert cache.get(key) is None


def test_service_applies_fallback_partial_success_and_requested_order() -> None:
    provider = ProviderStub(
        DemoMarketProviderResult(
            series=[
                DemoMarketProviderSeries(
                    symbol="SPY",
                    display_name="SPY",
                    currency="USD",
                    provider="yahoo",
                    bars=[
                        DemoMarketRawBar(
                            timestamp=_ts(2026, 4, 8),
                            open=None,
                            close=501.0,
                            volume=1000.0,
                        )
                    ],
                )
            ],
            failures=[
                DemoMarketProviderFailure(
                    symbol="GC=F",
                    code="provider_unavailable",
                    message="Yahoo timeout",
                )
            ],
        )
    )
    service = DemoMarketSeriesService(provider=provider)

    payload = service.get_series(
        symbols=["GC=F", "SPY"],
        field=DemoMarketField.OPEN,
        data_range=DemoMarketRange.ONE_MONTH,
        interval=DemoMarketInterval.ONE_DAY,
        request_date=date(2026, 4, 10),
    )

    assert [item.symbol for item in payload.series] == ["SPY"]
    assert payload.series[0].metadata.requested_field == DemoMarketField.OPEN
    assert payload.series[0].metadata.served_field == DemoMarketField.CLOSE
    assert payload.series[0].metadata.partial is True
    warning_codes = [item.code for item in payload.warnings]
    assert "provider_unavailable" in warning_codes
    assert "field_unavailable" in warning_codes


def test_service_raises_all_symbols_failed_when_none_can_be_served() -> None:
    provider = ProviderStub(
        DemoMarketProviderResult(
            series=[],
            failures=[
                DemoMarketProviderFailure(
                    symbol="SPY",
                    code="provider_unavailable",
                    message="Yahoo unavailable",
                )
            ],
        )
    )
    service = DemoMarketSeriesService(provider=provider)

    with pytest.raises(ApiError) as exc:
        service.get_series(
            symbols=["SPY"],
            field=DemoMarketField.CLOSE,
            data_range=DemoMarketRange.ONE_YEAR,
            interval=DemoMarketInterval.ONE_DAY,
            request_date=date(2026, 4, 10),
        )

    assert exc.value.status_code == 503
    assert exc.value.code == "all_symbols_failed"


def test_service_raises_all_symbols_failed_when_field_has_no_usable_points() -> None:
    provider = ProviderStub(
        DemoMarketProviderResult(
            series=[
                DemoMarketProviderSeries(
                    symbol="SPY",
                    display_name="SPY",
                    currency="USD",
                    provider="yahoo",
                    bars=[
                        DemoMarketRawBar(
                            timestamp=_ts(2026, 4, 8),
                            open=None,
                            close=None,
                            volume=None,
                        )
                    ],
                )
            ]
        )
    )
    service = DemoMarketSeriesService(provider=provider)

    with pytest.raises(ApiError) as exc:
        service.get_series(
            symbols=["SPY"],
            field=DemoMarketField.CLOSE,
            data_range=DemoMarketRange.ONE_YEAR,
            interval=DemoMarketInterval.ONE_DAY,
            request_date=date(2026, 4, 10),
        )

    assert exc.value.code == "all_symbols_failed"


def test_service_emits_stale_warning_when_lag_exceeds_threshold() -> None:
    provider = ProviderStub(
        DemoMarketProviderResult(
            series=[
                DemoMarketProviderSeries(
                    symbol="SPY",
                    display_name="SPY",
                    currency="USD",
                    provider="yahoo",
                    bars=[
                        DemoMarketRawBar(
                            timestamp=_ts(2026, 1, 1),
                            open=400.0,
                            close=401.0,
                            volume=1000.0,
                        )
                    ],
                )
            ]
        )
    )
    service = DemoMarketSeriesService(provider=provider)

    payload = service.get_series(
        symbols=["SPY"],
        field=DemoMarketField.CLOSE,
        data_range=DemoMarketRange.ONE_YEAR,
        interval=DemoMarketInterval.ONE_DAY,
        request_date=date(2026, 2, 10),
    )

    assert any(item.code == "stale_data" for item in payload.warnings)


def test_service_uses_cache_for_identical_requests_and_bypasses_for_key_change() -> None:
    provider = ProviderStub(
        DemoMarketProviderResult(
            series=[
                DemoMarketProviderSeries(
                    symbol="SPY",
                    display_name="SPY",
                    currency="USD",
                    provider="yahoo",
                    bars=[
                        DemoMarketRawBar(
                            timestamp=_ts(2026, 4, 8),
                            open=500.0,
                            close=501.0,
                            volume=1000.0,
                        )
                    ],
                )
            ]
        )
    )
    service = DemoMarketSeriesService(provider=provider)

    first = service.get_series(
        symbols=["SPY"],
        field=DemoMarketField.CLOSE,
        data_range=DemoMarketRange.ONE_MONTH,
        interval=DemoMarketInterval.ONE_DAY,
        request_date=date(2026, 4, 10),
    )
    second = service.get_series(
        symbols=["SPY"],
        field=DemoMarketField.CLOSE,
        data_range=DemoMarketRange.ONE_MONTH,
        interval=DemoMarketInterval.ONE_DAY,
        request_date=date(2026, 4, 10),
    )

    assert provider.calls == 1
    assert first.model_dump() == second.model_dump()

    service.get_series(
        symbols=["SPY"],
        field=DemoMarketField.OPEN,
        data_range=DemoMarketRange.ONE_MONTH,
        interval=DemoMarketInterval.ONE_DAY,
        request_date=date(2026, 4, 10),
    )
    assert provider.calls == 2
