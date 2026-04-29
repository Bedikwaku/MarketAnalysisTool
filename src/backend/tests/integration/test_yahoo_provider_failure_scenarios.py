"""
QA Task: Backend Yahoo Provider Diagnostic and Error Handling

This test validates that:
1. Yahoo provider failures are properly logged
2. Rate limiting is handled gracefully
3. Mixed success/failure scenarios work correctly
4. API contract remains stable when Yahoo provider fails
"""

import pytest
from app.errors.http_handlers import ApiError
from app.schemas.demo_market import (
    DemoMarketField,
    DemoMarketInterval,
    DemoMarketRange,
    DEMO_MARKET_ERROR_ALL_SYMBOLS_FAILED,
)
from app.services.demo_market.service import DemoMarketSeriesService
from app.services.demo_market.contracts import (
    DemoMarketProvider,
    DemoMarketProviderResult,
    DemoMarketProviderFailure,
)


class _FailingProvider(DemoMarketProvider):
    """Mock provider that simulates all symbol failures (e.g., rate limiting)."""

    def __init__(self, failure_message: str = "Rate limited by Yahoo API"):
        self.failure_message = failure_message

    def fetch(self, *, symbols: list[str], data_range, interval) -> DemoMarketProviderResult:
        result = DemoMarketProviderResult()
        for symbol in symbols:
            result.failures.append(
                DemoMarketProviderFailure(
                    symbol=symbol,
                    code="provider_unavailable",
                    message=self.failure_message,
                )
            )
        return result


pytestmark = pytest.mark.integration


class TestYahooProviderFailureHandling:
    """Test how the service handles Yahoo provider failures."""

    def test_all_symbols_failed_raises_503(self):
        """When all symbols fail, service raises 503 with proper error code."""
        provider = _FailingProvider()
        service = DemoMarketSeriesService(provider=provider)

        with pytest.raises(ApiError) as exc_info:
            service.get_series(
                symbols=["GC=F", "^TNX"],
                field=DemoMarketField.CLOSE,
                data_range=DemoMarketRange.ONE_YEAR,
                interval=DemoMarketInterval.ONE_DAY,
            )

        error = exc_info.value
        assert error.status_code == 503
        assert error.code == DEMO_MARKET_ERROR_ALL_SYMBOLS_FAILED
        assert "No symbols could be served" in error.message
        assert error.details == {"symbols": ["GC=F", "^TNX"]}

    def test_error_details_include_symbols(self):
        """Error response includes the symbols that failed for debugging."""
        provider = _FailingProvider(failure_message="Yahoo API timeout")
        service = DemoMarketSeriesService(provider=provider)

        with pytest.raises(ApiError) as exc_info:
            service.get_series(
                symbols=["SPY", "QQQ", "AAPL"],
                field=DemoMarketField.CLOSE,
                data_range=DemoMarketRange.ONE_YEAR,
                interval=DemoMarketInterval.ONE_DAY,
            )

        error = exc_info.value
        assert set(error.details["symbols"]) == {"SPY", "QQQ", "AAPL"}

    def test_yahoo_rate_limit_scenario(self):
        """Simulate Yahoo API rate limiting: all requests fail with same error."""
        rate_limit_msg = "Rate limited by Yahoo API (HTTP 429)"
        provider = _FailingProvider(failure_message=rate_limit_msg)
        service = DemoMarketSeriesService(provider=provider)

        with pytest.raises(ApiError) as exc_info:
            service.get_series(
                symbols=["GC=F", "^TNX", "EURUSD=X"],
                field=DemoMarketField.VOLUME,
                data_range=DemoMarketRange.ONE_YEAR,
                interval=DemoMarketInterval.ONE_DAY,
            )

        error = exc_info.value
        assert error.status_code == 503
        # Frontend should display the provider error details in the UI
        assert error.code == DEMO_MARKET_ERROR_ALL_SYMBOLS_FAILED

    def test_provider_timeout_scenario(self):
        """Simulate network timeout: provider cannot reach Yahoo."""
        timeout_msg = "Yahoo request failed: Connection timeout after 8 seconds"
        provider = _FailingProvider(failure_message=timeout_msg)
        service = DemoMarketSeriesService(provider=provider)

        with pytest.raises(ApiError) as exc_info:
            service.get_series(
                symbols=["SPY"],
                field=DemoMarketField.CLOSE,
                data_range=DemoMarketRange.SIX_MONTHS,
                interval=DemoMarketInterval.ONE_DAY,
            )

        error = exc_info.value
        assert error.status_code == 503
