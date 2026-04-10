from fastapi.testclient import TestClient


def _seed_project_and_strategy(client: TestClient) -> tuple[str, str]:
    project = client.post("/api/v1/projects", json={"name": "P1"}).json()["data"]
    strategy = client.post(
        f"/api/v1/projects/{project['id']}/strategies",
        json={"name": "S1"},
    ).json()["data"]
    return project["id"], strategy["id"]


def test_idempotent_run_creation_returns_original_result(client: TestClient) -> None:
    project_id, strategy_id = _seed_project_and_strategy(client)
    payload = {"project_id": project_id, "strategy_id": strategy_id, "config": {"seed": 1}}

    first = client.post("/api/v1/runs", headers={"Idempotency-Key": "abc"}, json=payload)
    second = client.post("/api/v1/runs", headers={"Idempotency-Key": "abc"}, json=payload)

    assert first.status_code == 200
    assert second.status_code == 200
    assert first.json()["data"]["id"] == second.json()["data"]["id"]
