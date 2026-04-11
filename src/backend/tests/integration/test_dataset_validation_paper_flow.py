import pytest
from fastapi.testclient import TestClient

pytestmark = pytest.mark.integration


def test_dataset_validation_paper_flow(client: TestClient, request_id_header: dict[str, str]) -> None:
    ingestion_response = client.post(
        "/api/v1/datasets/ingestions",
        headers=request_id_header,
        json={"provider": "stooq", "asset_class": "equity"},
    )
    assert ingestion_response.status_code == 200
    ingestion_payload = ingestion_response.json()
    assert ingestion_payload["meta"]["request_id"] == "req-fixed-001"
    assert ingestion_payload["data"]["status"] == "queued"

    validation_response = client.post(
        "/api/v1/validation/walk-forward",
        headers=request_id_header,
        json={"strategy_id": "strat-001", "windows": 3},
    )
    assert validation_response.status_code == 200
    validation_payload = validation_response.json()["data"]
    assert validation_payload["type"] == "walk_forward"
    assert validation_payload["status"] == "accepted"

    account_response = client.post(
        "/api/v1/paper/accounts",
        headers=request_id_header,
        json={"provider": "sim", "label": "flow-account"},
    )
    assert account_response.status_code == 200
    account_id = account_response.json()["data"]["account_id"]

    deployment_response = client.post(
        "/api/v1/paper/deployments",
        headers={**request_id_header, "Idempotency-Key": "flow-deploy-001"},
        json={"account_id": account_id, "strategy_id": "strat-001"},
    )
    assert deployment_response.status_code == 200
    deployment_id = deployment_response.json()["data"]["deployment_id"]

    drift_response = client.get(
        f"/api/v1/paper/deployments/{deployment_id}/drift",
        headers=request_id_header,
    )
    assert drift_response.status_code == 200
    drift_payload = drift_response.json()["data"]

    drift_repeat_response = client.get(
        f"/api/v1/paper/deployments/{deployment_id}/drift",
        headers=request_id_header,
    )
    assert drift_repeat_response.status_code == 200
    assert drift_repeat_response.json()["data"] == drift_payload
