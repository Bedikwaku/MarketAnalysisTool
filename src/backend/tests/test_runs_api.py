from fastapi.testclient import TestClient


def _seed_project_and_strategy(client: TestClient) -> tuple[str, str]:
    project = client.post("/api/v1/projects", json={"name": "P1"}).json()["data"]
    strategy = client.post(
        f"/api/v1/projects/{project['id']}/strategies",
        json={"name": "S1"},
    ).json()["data"]
    return project["id"], strategy["id"]


def test_run_lifecycle_endpoints(client: TestClient) -> None:
    project_id, strategy_id = _seed_project_and_strategy(client)

    create_response = client.post(
        "/api/v1/runs",
        headers={"Idempotency-Key": "run-key-1"},
        json={
            "project_id": project_id,
            "strategy_id": strategy_id,
            "config": {"seed": 42},
        },
    )
    assert create_response.status_code == 200
    run = create_response.json()["data"]

    get_response = client.get(f"/api/v1/runs/{run['id']}")
    assert get_response.status_code == 200
    assert get_response.json()["data"]["id"] == run["id"]

    cancel_response = client.post(f"/api/v1/runs/{run['id']}/cancel")
    assert cancel_response.status_code == 200
    assert cancel_response.json()["data"]["status"] == "canceled"

    tearsheet_response = client.get(f"/api/v1/runs/{run['id']}/tearsheet")
    assert tearsheet_response.status_code == 200
    assert tearsheet_response.json()["data"]["run_id"] == run["id"]


def test_run_creation_requires_idempotency_key(client: TestClient) -> None:
    project_id, strategy_id = _seed_project_and_strategy(client)

    response = client.post(
        "/api/v1/runs",
        json={"project_id": project_id, "strategy_id": strategy_id, "config": {}},
    )
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "idempotency_key_required"
