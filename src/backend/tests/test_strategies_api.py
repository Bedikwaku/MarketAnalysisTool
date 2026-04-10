from fastapi.testclient import TestClient


def test_strategy_routes_require_existing_project(client: TestClient) -> None:
    response = client.post(
        "/api/v1/projects/missing/strategies",
        json={"name": "Mean Reversion"},
    )

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "project_not_found"


def test_create_and_list_strategies(client: TestClient) -> None:
    project = client.post("/api/v1/projects", json={"name": "P1"}).json()["data"]

    create_response = client.post(
        f"/api/v1/projects/{project['id']}/strategies",
        json={"name": "Mean Reversion", "code": "signal=close<ma"},
    )
    assert create_response.status_code == 200

    list_response = client.get(f"/api/v1/projects/{project['id']}/strategies")
    assert list_response.status_code == 200
    items = list_response.json()["data"]
    assert len(items) == 1
    assert items[0]["name"] == "Mean Reversion"
