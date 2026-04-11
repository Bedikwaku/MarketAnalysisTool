from fastapi.testclient import TestClient


def test_validation_endpoints_return_persisted_payloads(client: TestClient) -> None:
    walk_response = client.post(
        "/api/v1/validation/walk-forward",
        json={"strategy_id": "s1", "windows": 3},
    )
    assert walk_response.status_code == 200
    walk_payload = walk_response.json()["data"]
    assert walk_payload["validation_id"]
    assert walk_payload["type"] == "walk_forward"
    assert walk_payload["status"] == "accepted"
    assert walk_payload["request_summary"] == {"windows": 3}
    assert walk_payload["result"] == {"status": "pending"}

    leakage_response = client.post(
        "/api/v1/validation/leakage-check",
        json={"strategy_id": "s1"},
    )
    assert leakage_response.status_code == 200
    leakage_payload = leakage_response.json()["data"]
    assert leakage_payload["validation_id"]
    assert leakage_payload["type"] == "leakage_check"
    assert leakage_payload["status"] == "accepted"
    assert leakage_payload["request_summary"] == {"check": "leakage"}
    assert leakage_payload["result"] == {"status": "pending"}
