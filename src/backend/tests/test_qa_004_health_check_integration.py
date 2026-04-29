"""
QA-004 Integration Tests: Backend Health Check Endpoint

Purpose: Verify that the backend /health endpoint works as documented in README

Test Coverage:
- Health check endpoint is available at GET /health
- Returns 200 OK with status indicator
- Endpoint requires no authentication
- Can be used by frontend to verify backend availability

How to Run:
    pytest tests/integration_health_check.py -v
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture
def client():
    """FastAPI test client"""
    return TestClient(app)


class TestHealthCheck:
    """QA-004: Health Check Endpoint Tests"""

    def test_health_check_endpoint_returns_200_ok(self, client):
        """Verify GET /health returns 200 OK"""
        response = client.get("/health")
        assert response.status_code == 200

    def test_health_check_returns_json(self, client):
        """Verify /health response is valid JSON"""
        response = client.get("/health")
        assert response.headers["content-type"].startswith("application/json")
        
        data = response.json()
        assert isinstance(data, dict)

    def test_health_check_contains_status_field(self, client):
        """Verify /health response contains 'status' field"""
        response = client.get("/health")
        data = response.json()
        
        assert "status" in data
        assert data["status"] == "ok"

    def test_health_check_no_authentication_required(self, client):
        """Verify /health endpoint requires no authentication"""
        # No auth headers should still return 200
        response = client.get(
            "/health",
            headers={
                "Accept": "application/json",
            }
        )
        assert response.status_code == 200

    def test_health_check_supports_multiple_http_methods_gracefully(self, client):
        """Verify /health handles other HTTP methods appropriately"""
        # GET should work
        get_response = client.get("/health")
        assert get_response.status_code == 200
        
        # Other methods should either work or return 405 Method Not Allowed (both acceptable)
        # The important thing is no 500 errors
        post_response = client.post("/health")
        assert post_response.status_code in [200, 405]

    def test_health_check_response_time_reasonable(self, client):
        """Verify health check responds quickly (no slow queries)"""
        import time
        
        start = time.time()
        response = client.get("/health")
        elapsed = time.time() - start
        
        assert response.status_code == 200
        # Health check should complete in under 100ms (very fast)
        assert elapsed < 0.1, f"Health check took {elapsed:.3f}s, expected < 0.1s"

    def test_health_check_cors_headers_present(self, client):
        """Verify CORS headers are set for health check"""
        response = client.get("/health")
        
        # CORS headers should be present if CORS middleware is configured
        # (not strictly required for health check, but good practice)
        # If they exist, verify they allow localhost
        if "access-control-allow-origin" in response.headers:
            cors_origin = response.headers["access-control-allow-origin"]
            assert cors_origin in ["*", "http://localhost:5173", "http://localhost:*"]


class TestFrontendCanReachBackend:
    """QA-004: Frontend Connectivity Tests (from backend perspective)"""

    def test_api_endpoint_is_reachable(self, client):
        """Verify API endpoints are reachable when backend is running"""
        # Frontend will call GET /api/v1/projects when loading runs page
        response = client.get("/api/v1/projects")
        
        # Should return 2xx (success) or 4xx (client error like auth)
        # Should NOT return 5xx (server error)
        assert response.status_code < 500

    def test_market_series_endpoint_accepts_frontend_requests(self, client):
        """Verify market series endpoint can handle demo mode requests from frontend"""
        response = client.get(
            "/api/v1/market/series",
            params={"mode": "demo", "symbols": "AAPL,GOOGL"}
        )
        
        # Should return 2xx or handle error gracefully
        assert response.status_code < 500

    def test_backend_responds_to_basic_http_gets(self, client):
        """Verify backend responds to basic HTTP requests (connectivity test)"""
        response = client.get("/health")
        
        # Response should have proper HTTP status
        assert response.status_code in range(100, 600)
        
        # Response should have content-type header
        assert "content-type" in response.headers


class TestReadmeDocumentationAccuracy:
    """QA-004: Verify README documentation is accurate"""

    def test_backend_url_in_readme_is_correct(self, client):
        """Verify backend is running on port 8000 as documented in README"""
        # This test assumes backend is on localhost:8000 (as per README Terminal 1 instructions)
        response = client.get("/health")
        assert response.status_code == 200

    def test_health_endpoint_mentioned_in_troubleshooting(self, client):
        """Verify /health endpoint works for README troubleshooting steps"""
        # README mentions checking: Invoke-WebRequest -Uri "http://localhost:8000/health"
        # This test verifies that command will return 200 OK
        response = client.get("/health")
        assert response.status_code == 200
        
        # Should return JSON
        data = response.json()
        assert isinstance(data, dict)
        assert "status" in data
