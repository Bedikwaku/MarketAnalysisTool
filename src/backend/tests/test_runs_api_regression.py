"""Regression test for /runs API availability and schema correctness.

This test ensures that the backtest_runs table includes all required columns
and that GET /api/v1/runs does not raise OperationalError.

Fixes issue: Network error on /runs page when schema is out of sync with ORM model.
"""

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture
def client():
    app = create_app()
    return TestClient(app)


def test_get_runs_returns_200_not_500(client: TestClient) -> None:
    """GET /api/v1/runs should return 200 with empty list, not 500 OperationalError."""
    response = client.get("/api/v1/runs")
    assert response.status_code == 200
    data = response.json()
    assert data["data"] is not None
    assert isinstance(data["data"], list)
    assert data["error"] is None


def test_get_runs_with_filters_returns_200(client: TestClient) -> None:
    """GET /api/v1/runs with query filters should return 200."""
    response = client.get("/api/v1/runs?project_id=test&strategy_id=test")
    assert response.status_code == 200
    data = response.json()
    assert data["data"] is not None
    assert isinstance(data["data"], list)


def test_get_runs_includes_cors_headers_on_success(client: TestClient) -> None:
    """GET /api/v1/runs should include CORS headers for frontend origin."""
    response = client.get(
        "/api/v1/runs",
        headers={"Origin": "http://localhost:5173"}
    )
    assert response.status_code == 200
    assert "access-control-allow-origin" in response.headers


def test_get_runs_includes_cors_headers_on_error(client: TestClient) -> None:
    """Even on 404, /api/v1/runs/{id} should include CORS headers."""
    response = client.get(
        "/api/v1/runs/nonexistent",
        headers={"Origin": "http://localhost:5173"}
    )
    assert response.status_code == 404
    assert "access-control-allow-origin" in response.headers
    data = response.json()
    assert data["error"] is not None


def test_backtest_runs_schema_has_required_columns(client: TestClient) -> None:
    """Verify backtest_runs table has all columns expected by ORM model.
    
    This regression test fails if schema is out of sync with ORM model,
    which manifests as OperationalError on /api/v1/runs queries.
    """
    from app.db.session import engine
    from sqlalchemy import text
    
    with engine.connect() as connection:
        result = connection.execute(
            text("PRAGMA table_info(backtest_runs)")
        )
        columns = {row[1] for row in result}
        
        # Verify ORM model columns exist
        required_columns = {
            "id",
            "project_id",
            "strategy_id",
            "status",
            "dataset_version",
            "config_hash",
            "seed",
            "config",
            "metrics",
            "created_at",
            "updated_at",
        }
        
        missing_columns = required_columns - columns
        assert (
            not missing_columns
        ), f"backtest_runs table missing columns: {missing_columns}"
