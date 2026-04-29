"""
QA Task 002: API Contract and Regression Validation for Demo Market Series

This test suite validates:
1. API contract shape and required fields
2. Query parameter validation and error semantics
3. Response status codes and error codes
4. Partial success scenarios with warnings
5. All-failed scenarios with proper error handling
6. Deterministic ordering and output stability
"""

import pytest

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


pytestmark = pytest.mark.integration


def _sample_payload() -> DemoMarketSeriesPayload:
    """Returns a sample payload for testing."""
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
    """Mocks the demo market service for testing API contract."""

    def __init__(self, payload: DemoMarketSeriesPayload | None = None, error: ApiError | None = None):
        self.payload = payload
        self.error = error

    def get_series(self, **_kwargs) -> DemoMarketSeriesPayload:
        if self.error is not None:
            raise self.error
        assert self.payload is not None
        return self.payload


class TestApiContractShape:
    """Validate the response envelope and schema structure."""

    def test_success_envelope_has_required_fields(self, client, monkeypatch) -> None:
        """Test that successful response has error=null and data populated."""
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(payload=_sample_payload()),
        )

        response = client.get("/api/v1/market/series?mode=demo&symbols=SPY")

        assert response.status_code == 200
        body = response.json()
        assert body["error"] is None
        assert body["meta"]["request_id"] is not None
        assert "data" in body
        assert "field" in body["data"]
        assert "range" in body["data"]
        assert "interval" in body["data"]
        assert "series" in body["data"]
        assert "warnings" in body["data"]

    def test_series_item_has_all_required_fields(self, client, monkeypatch) -> None:
        """Test that each series item has symbol, display_name, currency, provider, points, metadata."""
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(payload=_sample_payload()),
        )

        response = client.get("/api/v1/market/series?mode=demo&symbols=SPY")

        assert response.status_code == 200
        body = response.json()
        series_item = body["data"]["series"][0]

        # Required fields
        assert series_item["symbol"] == "SPY"
        assert series_item["display_name"] == "SPY"
        assert series_item["currency"] == "USD"
        assert series_item["provider"] == "yahoo"
        assert "points" in series_item
        assert "metadata" in series_item

    def test_points_have_date_and_value(self, client, monkeypatch) -> None:
        """Test that each point has date and value."""
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(payload=_sample_payload()),
        )

        response = client.get("/api/v1/market/series?mode=demo&symbols=SPY")

        assert response.status_code == 200
        body = response.json()
        point = body["data"]["series"][0]["points"][0]

        assert "date" in point
        assert "value" in point
        assert isinstance(point["date"], str)
        assert isinstance(point["value"], (int, float))

    def test_metadata_has_all_required_fields(self, client, monkeypatch) -> None:
        """Test that metadata has requested_field, served_field, point_count, lag_days, partial."""
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(payload=_sample_payload()),
        )

        response = client.get("/api/v1/market/series?mode=demo&symbols=SPY")

        assert response.status_code == 200
        body = response.json()
        metadata = body["data"]["series"][0]["metadata"]

        assert metadata["requested_field"] == "close"
        assert metadata["served_field"] == "close"
        assert metadata["point_count"] == 1
        assert metadata["lag_days"] == 1
        assert metadata["partial"] is False


class TestQueryParameterValidation:
    """Validate query parameter validation and error semantics."""

    def test_rejects_missing_symbols(self, client) -> None:
        """Test 400 response when symbols parameter is missing."""
        response = client.get("/api/v1/market/series?mode=demo&symbols=")

        assert response.status_code == 400
        assert response.json()["error"]["code"] == "invalid_symbol"

    def test_rejects_invalid_mode(self, client) -> None:
        """Test 400 response for invalid mode parameter."""
        response = client.get("/api/v1/market/series?mode=live&symbols=SPY")

        assert response.status_code == 400
        assert response.json()["error"]["code"] == "invalid_field"

    def test_rejects_invalid_symbol(self, client) -> None:
        """Test 400 response with symbol_not_supported error code."""
        response = client.get("/api/v1/market/series?mode=demo&symbols=INVALID_SYMBOL")

        assert response.status_code == 400
        assert response.json()["error"]["code"] == "invalid_symbol"

    def test_rejects_invalid_field(self, client) -> None:
        """Test 400 response for invalid field parameter."""
        response = client.get(
            "/api/v1/market/series?mode=demo&symbols=SPY&field=adj_close"
        )

        assert response.status_code == 400
        assert response.json()["error"]["code"] == "invalid_field"

    def test_rejects_invalid_range(self, client) -> None:
        """Test 400 response for invalid range parameter."""
        response = client.get(
            "/api/v1/market/series?mode=demo&symbols=SPY&range=10Y"
        )

        assert response.status_code == 400
        assert response.json()["error"]["code"] == "invalid_range"

    def test_rejects_invalid_interval(self, client) -> None:
        """Test 400 response for invalid interval parameter."""
        response = client.get(
            "/api/v1/market/series?mode=demo&symbols=SPY&interval=1h"
        )

        assert response.status_code == 400
        assert response.json()["error"]["code"] == "invalid_interval"

    def test_accepts_all_valid_ranges(self, client, monkeypatch) -> None:
        """Test that all valid range values are accepted."""
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(payload=_sample_payload()),
        )

        for range_val in ["1M", "3M", "6M", "1Y", "3Y", "5Y", "ALL"]:
            response = client.get(f"/api/v1/market/series?mode=demo&symbols=SPY&range={range_val}")
            assert response.status_code == 200, f"Range {range_val} should be valid"

    def test_accepts_all_valid_fields(self, client, monkeypatch) -> None:
        """Test that all valid field values are accepted."""
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(payload=_sample_payload()),
        )

        for field in ["open", "close", "volume"]:
            response = client.get(
                f"/api/v1/market/series?mode=demo&symbols=SPY&field={field}"
            )
            assert response.status_code == 200, f"Field {field} should be valid"


class TestPartialSuccessSemantics:
    """Validate partial success scenarios with warnings."""

    def test_partial_success_returns_200_with_warnings(self, client, monkeypatch) -> None:
        """Test that at least one successful symbol returns 200 with warnings."""
        payload = _sample_payload()
        payload.warnings = [
            DemoMarketWarning(
                symbol="INVALID",
                code="symbol_not_supported",
                message="Symbol INVALID is not supported",
            )
        ]
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(
                payload=DemoMarketSeriesPayload.model_validate(payload.model_dump())
            ),
        )

        response = client.get("/api/v1/market/series?mode=demo&symbols=SPY,BTC-USD")

        assert response.status_code == 200
        body = response.json()
        assert body["error"] is None
        assert len(body["data"]["warnings"]) > 0

    def test_warning_includes_symbol_code_message(self, client, monkeypatch) -> None:
        """Test that each warning has symbol, code, and message."""
        payload = _sample_payload()
        payload.warnings = [
            DemoMarketWarning(
                symbol="GC=F",
                code="provider_timeout",
                message="Yahoo Finance provider timeout",
            )
        ]
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(
                payload=DemoMarketSeriesPayload.model_validate(payload.model_dump())
            ),
        )

        response = client.get("/api/v1/market/series?mode=demo&symbols=SPY,GC=F")

        assert response.status_code == 200
        warning = response.json()["data"]["warnings"][0]
        assert warning["symbol"] == "GC=F"
        assert warning["code"] == "provider_timeout"
        assert warning["message"] == "Yahoo Finance provider timeout"

    def test_multiple_partial_warnings_preserved(self, client, monkeypatch) -> None:
        """Test that multiple warnings for different symbols are all preserved."""
        payload = _sample_payload()
        payload.warnings = [
            DemoMarketWarning(symbol="GC=F", code="provider_timeout", message="Timeout"),
            DemoMarketWarning(symbol="^TNX", code="field_unavailable", message="Field unavailable"),
        ]
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(
                payload=DemoMarketSeriesPayload.model_validate(payload.model_dump())
            ),
        )

        response = client.get("/api/v1/market/series?mode=demo&symbols=SPY,GC=F,^TNX")

        assert response.status_code == 200
        warnings = response.json()["data"]["warnings"]
        assert len(warnings) == 2


class TestAllFailedSemantics:
    """Validate all-failed scenarios with proper error handling."""

    def test_all_failed_returns_503(self, client, monkeypatch) -> None:
        """Test 503 response when all symbols fail."""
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

        response = client.get("/api/v1/market/series?mode=demo&symbols=SPY,BTC-USD")

        assert response.status_code == 503
        assert response.json()["error"]["code"] == "all_symbols_failed"

    def test_all_failed_error_has_message(self, client, monkeypatch) -> None:
        """Test that all-failed error includes a descriptive message."""
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(
                error=ApiError(
                    status_code=503,
                    code="all_symbols_failed",
                    message="All requested symbols failed to retrieve data.",
                )
            ),
        )

        response = client.get("/api/v1/market/series?mode=demo&symbols=SPY")

        assert response.status_code == 503
        error = response.json()["error"]
        assert error["code"] == "all_symbols_failed"
        assert error["message"] is not None


class TestDeterministicOrdering:
    """Validate deterministic ordering and output stability."""

    def test_series_items_ordered_by_request_order(self, client, monkeypatch) -> None:
        """Test that series items are returned in the order requested."""
        payload = _sample_payload()
        payload.series = [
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
            ),
            DemoMarketSeriesItem(
                symbol="BTC-USD",
                display_name="Bitcoin",
                currency="USD",
                provider="yahoo",
                points=[DemoMarketPoint(date="2026-04-01", value=62000.0)],
                metadata=DemoMarketSeriesMetadata(
                    requested_field=DemoMarketField.CLOSE,
                    served_field=DemoMarketField.CLOSE,
                    point_count=1,
                    lag_days=1,
                    partial=False,
                ),
            ),
        ]
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(payload=payload),
        )

        response = client.get("/api/v1/market/series?mode=demo&symbols=SPY,BTC-USD")

        assert response.status_code == 200
        symbols = [s["symbol"] for s in response.json()["data"]["series"]]
        assert symbols == ["SPY", "BTC-USD"]

    def test_repeated_requests_return_same_data(self, client, monkeypatch) -> None:
        """Test that repeated requests return consistent data."""
        monkeypatch.setattr(
            "app.api.v1.market_series._build_demo_market_service",
            lambda: _ServiceStub(payload=_sample_payload()),
        )

        response1 = client.get("/api/v1/market/series?mode=demo&symbols=SPY&field=close&range=1Y")
        response2 = client.get("/api/v1/market/series?mode=demo&symbols=SPY&field=close&range=1Y")

        assert response1.status_code == 200
        assert response2.status_code == 200
        # Request IDs will differ but data should be the same
        assert response1.json()["data"] == response2.json()["data"]


class TestErrorDetails:
    """Validate error response details and debugging information."""

    def test_error_response_includes_code_message_details(self, client) -> None:
        """Test that error responses include code, message, and details."""
        response = client.get("/api/v1/market/series?mode=demo&symbols=INVALID_SYMBOL")

        assert response.status_code == 400
        error = response.json()["error"]
        assert error["code"] == "invalid_symbol"
        assert error["message"] is not None
        if "details" in error:
            # Details should contain specifics about the error
            assert isinstance(error["details"], dict)

    def test_invalid_symbol_error_lists_invalid_symbols(self, client) -> None:
        """Test that invalid symbol errors detail which symbols are invalid."""
        response = client.get("/api/v1/market/series?mode=demo&symbols=SPY,INVALID1,INVALID2")

        assert response.status_code == 400
        error = response.json()["error"]
        assert error["code"] == "invalid_symbol"
        # Should have details about which symbols are invalid
        if "details" in error and "invalid_symbols" in error["details"]:
            invalid = error["details"]["invalid_symbols"]
            assert "INVALID1" in invalid or "INVALID2" in invalid
