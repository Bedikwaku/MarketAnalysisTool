"""Unit tests for YahooDemoMarketProvider error handling and retry logic.

This test covers uncovered error paths in provider_yahoo.py:
- Line 144: URLError and TimeoutError detection in _is_retryable_transport_error
"""

import pytest
from unittest.mock import patch
from urllib.error import HTTPError, URLError
from io import BytesIO

from app.services.demo_market.provider_yahoo import YahooDemoMarketProvider
from app.schemas.demo_market import (
    DemoMarketInterval,
    DemoMarketRange,
)


class TestYahooDemoMarketProviderErrorHandling:
    """Test Yahoo provider error scenarios and retry logic."""

    def test_timeout_error_is_retryable(self):
        """Uncovered line 144: TimeoutError detection in _is_retryable_transport_error."""
        provider = YahooDemoMarketProvider(timeout_seconds=5)
        
        timeout_error = TimeoutError("Request timed out")
        assert provider._is_retryable_transport_error(timeout_error) is True

    def test_url_error_is_retryable(self):
        """Uncovered line 144: URLError detection in _is_retryable_transport_error."""
        provider = YahooDemoMarketProvider(timeout_seconds=5)
        
        url_error = URLError("Connection refused")
        assert provider._is_retryable_transport_error(url_error) is True

    def test_http_error_500_is_retryable(self):
        """HTTP 500 errors should be retryable."""
        provider = YahooDemoMarketProvider(timeout_seconds=5)
        
        http_error = HTTPError(
            url="http://example.com",
            code=500,
            msg="Internal Server Error",
            hdrs={},
            fp=BytesIO()
        )
        assert provider._is_retryable_transport_error(http_error) is True

    def test_http_error_503_is_retryable(self):
        """HTTP 503 errors should be retryable."""
        provider = YahooDemoMarketProvider(timeout_seconds=5)
        
        http_error = HTTPError(
            url="http://example.com",
            code=503,
            msg="Service Unavailable",
            hdrs={},
            fp=BytesIO()
        )
        assert provider._is_retryable_transport_error(http_error) is True

    def test_http_error_429_is_retryable(self):
        """HTTP 429 (rate limit) errors should be retryable."""
        provider = YahooDemoMarketProvider(timeout_seconds=5)
        
        http_error = HTTPError(
            url="http://example.com",
            code=429,
            msg="Too Many Requests",
            hdrs={},
            fp=BytesIO()
        )
        assert provider._is_retryable_transport_error(http_error) is True

    def test_http_error_404_is_not_retryable(self):
        """HTTP 404 errors should not be retryable."""
        provider = YahooDemoMarketProvider(timeout_seconds=5)
        
        http_error = HTTPError(
            url="http://example.com",
            code=404,
            msg="Not Found",
            hdrs={},
            fp=BytesIO()
        )
        assert provider._is_retryable_transport_error(http_error) is False

    def test_http_error_400_is_not_retryable(self):
        """HTTP 400 errors should not be retryable."""
        provider = YahooDemoMarketProvider(timeout_seconds=5)
        
        http_error = HTTPError(
            url="http://example.com",
            code=400,
            msg="Bad Request",
            hdrs={},
            fp=BytesIO()
        )
        assert provider._is_retryable_transport_error(http_error) is False

    def test_other_exception_is_not_retryable(self):
        """Other exception types should not be retryable."""
        provider = YahooDemoMarketProvider(timeout_seconds=5)
        
        other_error = ValueError("Some other error")
        assert provider._is_retryable_transport_error(other_error) is False

    def test_provider_fetch_handles_failures_gracefully(self):
        """Provider.fetch() should catch and report failures without raising."""
        provider = YahooDemoMarketProvider(timeout_seconds=5)
        
        with patch('app.services.demo_market.provider_yahoo.urlopen') as mock_urlopen:
            # Simulate an unexpected exception type
            mock_urlopen.side_effect = ValueError("Unexpected error")
            
            result = provider.fetch(
                symbols=["SPY"],
                data_range=DemoMarketRange.ONE_MONTH,
                interval=DemoMarketInterval.ONE_DAY,
            )
            
            # Should return result with failure, not raise
            assert len(result.failures) == 1
            assert result.failures[0].symbol == "SPY"
            assert "Yahoo request failed" in result.failures[0].message

    def test_provider_fetch_with_retriable_errors(self):
        """Provider should retry on retriable errors like URLError."""
        provider = YahooDemoMarketProvider(timeout_seconds=5)
        
        with patch('app.services.demo_market.provider_yahoo.urlopen') as mock_urlopen:
            with patch('app.services.demo_market.provider_yahoo.sleep'):
                # Always fail with URLError (retriable)
                mock_urlopen.side_effect = URLError("Connection refused")
                
                result = provider.fetch(
                    symbols=["SPY"],
                    data_range=DemoMarketRange.ONE_MONTH,
                    interval=DemoMarketInterval.ONE_DAY,
                )
                
                # Should have retried 3 times per symbol
                assert mock_urlopen.call_count == 3
                # And reported failure
                assert len(result.failures) == 1
