from datetime import UTC, datetime

from fastapi import APIRouter, Depends, Query

from app.api.deps import get_request_id
from app.errors.http_handlers import ApiError
from app.schemas.demo_market import (
    DEMO_MARKET_ERROR_INVALID_FIELD,
    DemoMarketSeriesPayload,
    parse_field,
    parse_fill_method,
    parse_interval,
    parse_range,
    parse_symbols_csv,
)
from app.schemas.envelope import success_envelope
from app.services.demo_market import DemoMarketSeriesService, YahooDemoMarketProvider

router = APIRouter(tags=["market"])


def _build_demo_market_service() -> DemoMarketSeriesService:
    return DemoMarketSeriesService(provider=YahooDemoMarketProvider())


@router.get("/market/series")
def get_market_series(
    mode: str = Query(...),
    symbols: str = Query(...),
    field: str | None = Query(None),
    range: str | None = Query(None),
    interval: str | None = Query(None),
    fill_method: str | None = Query(None),
    request_id: str = Depends(get_request_id),
) -> dict:
    if mode != "demo":
        raise ApiError(
            status_code=400,
            code=DEMO_MARKET_ERROR_INVALID_FIELD,
            message="Query parameter mode must be demo.",
            details={"received": mode, "allowed": ["demo"]},
        )

    requested_symbols = parse_symbols_csv(symbols)
    requested_field = parse_field(field)
    requested_range = parse_range(range)
    requested_interval = parse_interval(interval)
    requested_fill_method = parse_fill_method(fill_method)

    service = _build_demo_market_service()
    payload = service.get_series(
        symbols=requested_symbols,
        field=requested_field,
        data_range=requested_range,
        interval=requested_interval,
        fill_method=requested_fill_method,
        request_date=datetime.now(tz=UTC).date(),
    )

    return success_envelope(data=payload.model_dump(), request_id=request_id)
