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
    daily_values: dict[str, float] = {}

    for bar in sorted(bars, key=lambda item: item.timestamp):
        value = _field_value(bar=bar, field=field)
        numeric_value = _coerce_numeric(value)
        if numeric_value is None:
            continue

        day = datetime.fromtimestamp(bar.timestamp, tz=UTC).date().isoformat()
        # Keep one deterministic bar value per day while preserving latest-in-day overwrite.
        daily_values[day] = numeric_value

    return [DemoMarketPoint(date=day, value=value) for day, value in sorted(daily_values.items())]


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
