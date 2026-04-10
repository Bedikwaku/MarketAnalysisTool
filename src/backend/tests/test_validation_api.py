from fastapi.testclient import TestClient


def test_validation_endpoints_return_stub_payloads(client: TestClient) -> None:
    walk_response = client.post(
        "/api/v1/validation/walk-forward",
        json={"strategy_id": "s1", "windows": 3},
    )
    assert walk_response.status_code == 200
    assert walk_response.json()["data"]["type"] == "walk_forward"

    leakage_response = client.post(
        "/api/v1/validation/leakage-check",
        json={"strategy_id": "s1"},
    )
    assert leakage_response.status_code == 200
    assert leakage_response.json()["data"]["type"] == "leakage_check"
