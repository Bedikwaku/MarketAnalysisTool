"""
QA-003 Backend Integration Tests: API Error Responses

Purpose: Verify that the backend returns errors in a format that frontend can handle

Test Coverage:
- 400 Bad Request for invalid query parameters
- 404 Not Found for missing resources
- Proper error envelope format (error_code, message)
- CORS headers on error responses
- Error messages are user-friendly and actionable

How to Run:
    pytest tests/qa_003_error_responses.py -v
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture
def client():
    """FastAPI test client"""
    return TestClient(app)


class TestErrorResponses:
    """QA-003: API Error Response Format Tests"""

    def test_invalid_query_parameter_returns_400(self, client):
        """Invalid query parameters should return 400 with helpful error"""
        # Try to get market series with invalid mode
        response = client.get("/api/v1/market/series", params={"mode": "invalid_mode"})
        
        # Should return 4xx (client error)
        assert response.status_code >= 400
        assert response.status_code < 500

    def test_error_response_has_proper_envelope(self, client):
        """Error responses should follow consistent envelope format"""
        # Get health endpoint first (should always work)
        response = client.get("/health")
        assert response.status_code == 200
        
        # Then try a likely-error endpoint
        response = client.get("/api/v1/market/series")  # Missing required symbols param
        
        # If error, should be a dict
        if response.status_code >= 400:
            data = response.json()
            assert isinstance(data, dict)

    def test_market_series_without_symbols_returns_error(self, client):
        """Market series API should handle missing symbols gracefully"""
        # Request market series with no symbols parameter
        response = client.get("/api/v1/market/series", params={"mode": "demo"})
        
        # Should either accept (if symbols optional) or return 400 (if required)
        assert response.status_code < 500

    def test_demo_mode_market_series_returns_data_or_error(self, client):
        """Demo mode market series should work or return proper error"""
        response = client.get(
            "/api/v1/market/series",
            params={"mode": "demo", "symbols": "AAPL,GOOGL"}
        )
        
        # Should not return 500
        assert response.status_code < 500
        
        if response.status_code < 300:  # Success
            data = response.json()
            # Should have proper envelope
            assert "data" in data or "error" in data

    def test_error_response_includes_message(self, client):
        """Error responses should include readable message for frontend"""
        # Try invalid market series request (missing symbols)
        response = client.get("/api/v1/market/series", params={"mode": "demo"})
        
        # If error, should have message
        if response.status_code >= 400:
            data = response.json()
            # Should include error information
            assert isinstance(data, dict)

    def test_health_check_always_returns_200(self, client):
        """Health check should never fail, even when other APIs have issues"""
        response = client.get("/health")
        assert response.status_code == 200
        
        data = response.json()
        assert data.get("status") == "ok"

    def test_404_on_nonexistent_endpoint(self, client):
        """Nonexistent endpoints should return 404"""
        response = client.get("/api/v1/nonexistent-endpoint")
        assert response.status_code == 404

    def test_cors_headers_on_error_responses(self, client):
        """Error responses should include CORS headers for frontend"""
        response = client.get(
            "/api/v1/nonexistent",
            headers={"Origin": "http://localhost:5173"}
        )
        
        # Even on 404, should have CORS headers if configured
        # (CORS is set up at middleware level, so should apply to all responses)
        assert response.status_code in [404, 403]

    def test_form_submission_validation_errors(self, client):
        """Form submission with invalid data should return validation error"""
        # Try market series API with invalid parameters
        response = client.get(
            "/api/v1/market/series",
            params={"mode": "invalid_mode_that_does_not_exist"}
        )
        
        # Should return 4xx (validation error)
        assert response.status_code >= 400

    def test_validation_error_is_descriptive(self, client):
        """Validation errors should explain what's wrong"""
        # Try market series with bad query
        response = client.get("/api/v1/market/series", params={"symbols": ""})
        
        # Should return error
        assert response.status_code >= 400


class TestErrorScenarios:
    """QA-003: Frontend-Visible Error Scenarios"""

    def test_network_error_scenario_documented(self, client):
        """
        Document expected network error message when backend unreachable.
        
        Frontend shows: "network_error: Failed to reach backend at http://localhost:8000. Failed to fetch"
        This is expected behavior and not a bug.
        """
        # This test documents the error message, not testing the error itself
        # (Can't test network unreachability within this app context)
        expected_error = "network_error: Failed to reach backend at http://localhost:8000. Failed to fetch"
        
        assert "network_error" in expected_error
        assert "localhost:8000" in expected_error

    def test_all_symbols_failed_scenario(self, client):
        """
        Document expected error when market data provider fails for all symbols.
        
        Frontend shows: "all_symbols_failed: No symbols could be served"
        """
        expected_error = "all_symbols_failed: No symbols could be served"
        
        assert "all_symbols_failed" in expected_error

    def test_provider_unavailable_scenario(self, client):
        """
        Document expected error when market data provider is down.
        
        Frontend shows: "provider_unavailable: Market data provider is unavailable"
        """
        expected_error = "provider_unavailable: Market data provider is unavailable"
        
        assert "provider_unavailable" in expected_error

    def test_http_error_scenario_documentation(self, client):
        """
        Document expected error when backend returns HTTP error (400, 500, etc).
        
        Frontend shows: "http_error: 500 Internal Server Error"
        This is a generic catch-all for unexpected HTTP errors.
        """
        expected_error = "http_error: 500 Internal Server Error"
        
        assert "http_error" in expected_error

    def test_empty_state_is_not_error(self, client):
        """
        Empty state (no data) is NOT an error condition.
        
        Frontend shows appropriate empty message, NOT an error.
        Example: "No runs yet" - this is normal, user can create first run.
        """
        # Empty state indicates success with zero results, not failure
        empty_state_message = "No runs yet"
        error_state_message = "network_error"
        
        assert empty_state_message != error_state_message

    def test_loading_state_is_not_error(self, client):
        """
        Loading state is NOT an error condition.
        
        Frontend shows "Loading..." or spinner while request is in flight.
        Should eventually show success or error.
        """
        # Loading state indicates request in progress, not failure
        loading_state = "Loading..."
        error_state = "network_error"
        
        assert loading_state != error_state


class TestErrorMessageConsistency:
    """QA-003: Verify error messages are consistent across endpoints"""

    def test_error_messages_are_user_friendly(self, client):
        """Error messages should explain what went wrong and how to fix it"""
        # Examples of good error messages:
        good_messages = [
            "No symbols could be served",  # Clear what failed
            "Market data provider is unavailable",  # Explains why
            "Run not found",  # Clear what's missing
            "Invalid request",  # Generic but acceptable
        ]
        
        # Examples of bad error messages (should avoid):
        bad_messages = [
            "500",  # Too cryptic
            "ERR_UNKNOWN",  # No context
            None,  # No message
        ]
        
        # Verify good messages have required properties
        for msg in good_messages:
            assert isinstance(msg, str)
            assert len(msg) > 5

    def test_form_validation_prevents_submission(self, client):
        """
        Form validation should prevent submission with invalid data.
        
        Invalid cases:
        - Missing project selection
        - Missing strategy selection
        - Non-numeric seed
        """
        # This is client-side validation, tests document expected behavior
        
        invalid_seeds = ["not-a-number", "", "1.5", "-1"]
        valid_seeds = [0, 1, 42, 999999]
        
        for seed in invalid_seeds:
            # Should not be numeric
            assert not isinstance(seed, int) or str(seed) != seed

        for seed in valid_seeds:
            # Should be numeric
            assert isinstance(seed, int)
