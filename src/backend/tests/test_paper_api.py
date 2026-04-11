from fastapi.testclient import TestClient


def test_paper_deployment_requires_idempotency_key(client: TestClient) -> None:
    response = client.post(
        "/api/v1/paper/deployments",
        json={"account_id": "a1", "strategy_id": "s1"},
    )
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "idempotency_key_required"


def test_paper_account_deployment_and_drift(client: TestClient) -> None:
    account_response = client.post(
        "/api/v1/paper/accounts",
        json={"provider": "sim", "label": "default"},
    )
    assert account_response.status_code == 200
    account_id = account_response.json()["data"]["account_id"]

    deployment_response = client.post(
        "/api/v1/paper/deployments",
        headers={"Idempotency-Key": "dep-1"},
        json={"account_id": account_id, "strategy_id": "strat-1"},
    )
    assert deployment_response.status_code == 200
    deployment_payload = deployment_response.json()["data"]
    deployment_id = deployment_payload["deployment_id"]
    assert deployment_payload["status"] == "queued"

    drift_response = client.get(f"/api/v1/paper/deployments/{deployment_id}/drift")
    assert drift_response.status_code == 200
    drift_payload = drift_response.json()["data"]
    assert drift_payload["deployment_id"] == deployment_id

    drift_response_repeat = client.get(f"/api/v1/paper/deployments/{deployment_id}/drift")
    assert drift_response_repeat.status_code == 200
    assert drift_response_repeat.json()["data"] == drift_payload


def test_paper_deployment_idempotency_reuses_existing_response(client: TestClient) -> None:
    account_response = client.post(
        "/api/v1/paper/accounts",
        json={"provider": "sim", "label": "idempotent"},
    )
    assert account_response.status_code == 200
    account_id = account_response.json()["data"]["account_id"]

    first_response = client.post(
        "/api/v1/paper/deployments",
        headers={"Idempotency-Key": "paper-idem-1"},
        json={"account_id": account_id, "strategy_id": "strat-1"},
    )
    assert first_response.status_code == 200

    second_response = client.post(
        "/api/v1/paper/deployments",
        headers={"Idempotency-Key": "paper-idem-1"},
        json={"account_id": account_id, "strategy_id": "strat-2"},
    )
    assert second_response.status_code == 200
    assert second_response.json()["data"] == first_response.json()["data"]


def test_paper_drift_not_found_returns_envelope(client: TestClient) -> None:
    response = client.get("/api/v1/paper/deployments/missing/drift")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "deployment_not_found"
