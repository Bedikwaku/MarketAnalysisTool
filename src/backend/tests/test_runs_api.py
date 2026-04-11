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
    assert run["dataset_version"] == "unknown"
    assert run["config_hash"]
    assert run["seed"] == 42

    get_response = client.get(f"/api/v1/runs/{run['id']}")
    assert get_response.status_code == 200
    assert get_response.json()["data"]["id"] == run["id"]

    cancel_response = client.post(f"/api/v1/runs/{run['id']}/cancel")
    assert cancel_response.status_code == 200
    canceled_payload = cancel_response.json()["data"]
    assert canceled_payload["status"] == "canceled"
    assert canceled_payload["dataset_version"] == run["dataset_version"]
    assert canceled_payload["config_hash"] == run["config_hash"]
    assert canceled_payload["seed"] == run["seed"]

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


def test_list_runs_supports_filters_and_newest_first_order(client: TestClient) -> None:
    project1 = client.post("/api/v1/projects", json={"name": "P1"}).json()["data"]
    project2 = client.post("/api/v1/projects", json={"name": "P2"}).json()["data"]

    strategy1 = client.post(
        f"/api/v1/projects/{project1['id']}/strategies",
        json={"name": "S1"},
    ).json()["data"]
    strategy2 = client.post(
        f"/api/v1/projects/{project1['id']}/strategies",
        json={"name": "S2"},
    ).json()["data"]
    strategy3 = client.post(
        f"/api/v1/projects/{project2['id']}/strategies",
        json={"name": "S3"},
    ).json()["data"]

    run1 = client.post(
        "/api/v1/runs",
        headers={"Idempotency-Key": "list-run-1"},
        json={"project_id": project1["id"], "strategy_id": strategy1["id"], "config": {"seed": 1}},
    ).json()["data"]
    run2 = client.post(
        "/api/v1/runs",
        headers={"Idempotency-Key": "list-run-2"},
        json={"project_id": project1["id"], "strategy_id": strategy2["id"], "config": {"seed": 2}},
    ).json()["data"]
    run3 = client.post(
        "/api/v1/runs",
        headers={"Idempotency-Key": "list-run-3"},
        json={"project_id": project2["id"], "strategy_id": strategy3["id"], "config": {"seed": 3}},
    ).json()["data"]

    list_all = client.get("/api/v1/runs")
    assert list_all.status_code == 200
    all_items = list_all.json()["data"]
    assert [item["id"] for item in all_items] == [run3["id"], run2["id"], run1["id"]]

    list_by_project = client.get(f"/api/v1/runs?project_id={project1['id']}")
    assert list_by_project.status_code == 200
    project_items = list_by_project.json()["data"]
    assert [item["id"] for item in project_items] == [run2["id"], run1["id"]]

    list_by_strategy = client.get(f"/api/v1/runs?strategy_id={strategy1['id']}")
    assert list_by_strategy.status_code == 200
    strategy_items = list_by_strategy.json()["data"]
    assert [item["id"] for item in strategy_items] == [run1["id"]]
