from app.errors.http_handlers import ApiError
from app.api.v1.market_series import _build_demo_market_service
from app.schemas.demo_market import (
    DemoMarketField,
    DemoMarketInterval,
    DemoMarketPoint,
    DemoMarketRange,
    DemoMarketSeriesItem,
    DemoMarketSeriesMetadata,
    DemoMarketSeriesPayload,
    DemoMarketWarning,
)


def _sample_payload() -> DemoMarketSeriesPayload:
    return DemoMarketSeriesPayload(
        field=DemoMarketField.CLOSE,
        range=DemoMarketRange.ONE_YEAR,
        interval=DemoMarketInterval.ONE_DAY,
        series=[
            DemoMarketSeriesItem(
                symbol="SPY",
                display_name="SPY",
                currency="USD",
                provider="yahoo",
                points=[DemoMarketPoint(date="2026-04-01", value=501.0)],
                metadata=DemoMarketSeriesMetadata(
                    requested_field=DemoMarketField.CLOSE,
                    served_field=DemoMarketField.CLOSE,
                    point_count=1,
                    lag_days=1,
                    partial=False,
                ),
            )
        ],
        warnings=[],
    )


class _ServiceStub:
    def __init__(self, payload: DemoMarketSeriesPayload | None = None, error: ApiError | None = None):
        self.payload = payload
        self.error = error

    def get_series(self, **_kwargs) -> DemoMarketSeriesPayload:
        if self.error is not None:
            raise self.error
        assert self.payload is not None
        return self.payload


def test_build_demo_market_service_returns_service_instance() -> None:
    service = _build_demo_market_service()

    assert service is not None


def test_market_series_success_envelope(client, monkeypatch) -> None:
    monkeypatch.setattr(
        "app.api.v1.market_series._build_demo_market_service",
        lambda: _ServiceStub(payload=_sample_payload()),
    )

    response = client.get(
        "/api/v1/market/series?mode=demo&symbols=SPY&field=close&range=1Y&interval=1d"
    )

    assert response.status_code == 200
    body = response.json()
    assert body["error"] is None
    assert body["data"]["field"] == "close"
    assert body["data"]["series"][0]["symbol"] == "SPY"


def test_market_series_rejects_invalid_mode(client) -> None:
    response = client.get("/api/v1/market/series?mode=live&symbols=SPY")

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_field"


def test_market_series_rejects_invalid_symbol(client) -> None:
    response = client.get("/api/v1/market/series?mode=demo&symbols=SPY,AAPL")

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_symbol"
    assert response.json()["error"]["details"]["invalid_symbols"] == ["AAPL"]


def test_market_series_rejects_invalid_range(client) -> None:
    response = client.get("/api/v1/market/series?mode=demo&symbols=SPY&range=10Y")

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_range"


def test_market_series_rejects_invalid_field(client) -> None:
    response = client.get("/api/v1/market/series?mode=demo&symbols=SPY&field=adj_close")

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_field"


def test_market_series_rejects_invalid_interval(client) -> None:
    response = client.get("/api/v1/market/series?mode=demo&symbols=SPY&interval=1h")

    assert response.status_code == 400
    assert response.json()["error"]["code"] == "invalid_interval"


def test_market_series_returns_partial_success_with_warnings(client, monkeypatch) -> None:
    payload = _sample_payload()
    payload.warnings = [
        DemoMarketWarning(
            symbol="GC=F",
            code="provider_unavailable",
            message="Yahoo timeout",
        )
    ]
    monkeypatch.setattr(
        "app.api.v1.market_series._build_demo_market_service",
        lambda: _ServiceStub(payload=DemoMarketSeriesPayload.model_validate(payload.model_dump())),
    )

    response = client.get("/api/v1/market/series?mode=demo&symbols=GC=F,SPY")

    assert response.status_code == 200
    body = response.json()
    assert body["error"] is None
    assert body["data"]["warnings"][0]["code"] == "provider_unavailable"


def test_market_series_propagates_all_symbols_failed(client, monkeypatch) -> None:
    monkeypatch.setattr(
        "app.api.v1.market_series._build_demo_market_service",
        lambda: _ServiceStub(
            error=ApiError(
                status_code=503,
                code="all_symbols_failed",
                message="No symbols could be served for this request.",
            )
        ),
    )

    response = client.get("/api/v1/market/series?mode=demo&symbols=SPY")

    assert response.status_code == 503
    assert response.json()["error"]["code"] == "all_symbols_failed"
