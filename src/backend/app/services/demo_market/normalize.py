from datetime import UTC, date, datetime

from app.schemas.demo_market import (
    DemoMarketField,
    DemoMarketPoint,
    DemoMarketSeriesMetadata,
    DemoMarketWarning,
)
from app.services.demo_market.contracts import DemoMarketRawBar


def normalize_points_from_bars(
    *,
    bars: list[DemoMarketRawBar],
    field: DemoMarketField,
) -> list[DemoMarketPoint]:
    daily_bars: dict[str, DemoMarketRawBar] = {}

    for bar in sorted(bars, key=lambda item: item.timestamp):
        day = datetime.fromtimestamp(bar.timestamp, tz=UTC).date().isoformat()
        daily_bars[day] = bar

    points: list[DemoMarketPoint] = []
    for day, bar in sorted(daily_bars.items()):
        value = _field_value(bar=bar, field=field)
        numeric_value = _coerce_numeric(value)
        if numeric_value is None:
            continue

        points.append(
            DemoMarketPoint(
                date=day,
                value=numeric_value,
                open=_coerce_numeric(bar.open),
                high=_coerce_numeric(bar.high),
                low=_coerce_numeric(bar.low),
                close=_coerce_numeric(bar.close),
                volume=_coerce_numeric(bar.volume),
            )
        )

    return points


def build_series_metadata(
    *,
    requested_field: DemoMarketField,
    served_field: DemoMarketField,
    points: list[DemoMarketPoint],
    request_date: date,
) -> DemoMarketSeriesMetadata:
    lag_days = calculate_lag_days(points=points, request_date=request_date)
    return DemoMarketSeriesMetadata(
        requested_field=requested_field,
        served_field=served_field,
        point_count=len(points),
        lag_days=lag_days,
        partial=False,
    )


def calculate_lag_days(*, points: list[DemoMarketPoint], request_date: date) -> int:
    if not points:
        return 0

    latest_point_date = max(_parse_iso_date(point.date) for point in points)
    delta_days = (request_date - latest_point_date).days
    return max(delta_days, 0)


def build_stale_data_warning(*, symbol: str, lag_days: int) -> DemoMarketWarning | None:
    if lag_days <= 31:
        return None

    return DemoMarketWarning(
        symbol=symbol,
        code="stale_data",
        message=f"Latest available data is stale ({lag_days} lag days).",
    )


def _field_value(*, bar: DemoMarketRawBar, field: DemoMarketField) -> float | None:
    if field == DemoMarketField.OPEN:
        return bar.open
    if field == DemoMarketField.VOLUME:
        return bar.volume
    return bar.close


def _coerce_numeric(value: object) -> float | None:
    if value is None:
        return None
    if not isinstance(value, (int, float)):
        return None
    return float(value)


def _parse_iso_date(value: str) -> date:
    return date.fromisoformat(value)
