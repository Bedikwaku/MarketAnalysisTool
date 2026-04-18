from datetime import date, datetime, timezone

from app.schemas.demo_market import DemoMarketField, DemoMarketPoint
from app.services import demo_market
from app.services.demo_market.contracts import DemoMarketRawBar
from app.services.demo_market.normalize import (
    build_series_metadata,
    build_stale_data_warning,
    calculate_lag_days,
    normalize_points_from_bars,
)


def _ts(year: int, month: int, day: int, hour: int = 0) -> int:
    return int(datetime(year, month, day, hour, tzinfo=timezone.utc).timestamp())


def test_demo_market_package_exports_normalizers() -> None:
    assert demo_market.normalize_points_from_bars is normalize_points_from_bars


def test_normalize_points_filters_invalid_and_sorts_and_collapses_daily_values() -> None:
    bars = [
        DemoMarketRawBar(timestamp=_ts(2026, 4, 3), open=101.0, close=103.0, volume=1000.0),
        DemoMarketRawBar(timestamp=_ts(2026, 4, 1), open=None, close=None, volume=900.0),
        DemoMarketRawBar(timestamp=_ts(2026, 4, 2, 9), open=99.0, close=100.0, volume=950.0),
        DemoMarketRawBar(timestamp=_ts(2026, 4, 2, 15), open=99.5, close=101.25, volume=960.0),
        DemoMarketRawBar(timestamp=_ts(2026, 4, 4), open=1.0, close="bad", volume=970.0),  # type: ignore[arg-type]
    ]

    points_first = normalize_points_from_bars(bars=bars, field=DemoMarketField.CLOSE)
    points_second = normalize_points_from_bars(bars=bars, field=DemoMarketField.CLOSE)

    assert points_first == points_second
    assert [point.date for point in points_first] == ["2026-04-02", "2026-04-03"]
    assert [point.value for point in points_first] == [101.25, 103.0]


def test_normalize_points_supports_volume_field() -> None:
    bars = [
        DemoMarketRawBar(timestamp=_ts(2026, 4, 2), open=1.0, close=2.0, volume=1000.0),
        DemoMarketRawBar(timestamp=_ts(2026, 4, 3), open=1.0, close=2.0, volume=None),
    ]

    points = normalize_points_from_bars(bars=bars, field=DemoMarketField.VOLUME)

    assert points == [DemoMarketPoint(date="2026-04-02", value=1000.0)]


def test_normalize_points_supports_open_field() -> None:
    bars = [
        DemoMarketRawBar(timestamp=_ts(2026, 4, 2), open=10.5, close=2.0, volume=1000.0),
    ]

    points = normalize_points_from_bars(bars=bars, field=DemoMarketField.OPEN)

    assert points == [DemoMarketPoint(date="2026-04-02", value=10.5)]


def test_build_series_metadata_includes_point_count_and_lag_days() -> None:
    points = [
        DemoMarketPoint(date="2026-04-01", value=100.0),
        DemoMarketPoint(date="2026-04-08", value=101.0),
    ]

    metadata = build_series_metadata(
        requested_field=DemoMarketField.CLOSE,
        served_field=DemoMarketField.CLOSE,
        points=points,
        request_date=date(2026, 4, 10),
    )

    assert metadata.point_count == 2
    assert metadata.lag_days == 2
    assert metadata.partial is False


def test_calculate_lag_days_returns_zero_for_no_points_or_future_points() -> None:
    assert calculate_lag_days(points=[], request_date=date(2026, 4, 10)) == 0

    points = [DemoMarketPoint(date="2026-04-12", value=100.0)]
    assert calculate_lag_days(points=points, request_date=date(2026, 4, 10)) == 0


def test_build_stale_data_warning_behavior() -> None:
    assert build_stale_data_warning(symbol="SPY", lag_days=31) is None

    warning = build_stale_data_warning(symbol="SPY", lag_days=45)

    assert warning is not None
    assert warning.symbol == "SPY"
    assert warning.code == "stale_data"
    assert "45 lag days" in warning.message
