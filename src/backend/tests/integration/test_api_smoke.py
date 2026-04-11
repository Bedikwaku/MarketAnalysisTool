import pytest
from fastapi.testclient import TestClient

pytestmark = pytest.mark.integration


def test_api_smoke_health_and_projects(client: TestClient) -> None:
    health = client.get("/api/v1/health")
    assert health.status_code == 200

    project = client.post("/api/v1/projects", json={"name": "smoke"})
    assert project.status_code == 200
