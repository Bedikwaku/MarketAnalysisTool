from fastapi.testclient import TestClient


def test_validation_errors_return_standard_envelope(client: TestClient) -> None:
    response = client.post("/api/v1/projects", json={})

    assert response.status_code == 422
    payload = response.json()
    assert payload["data"] is None
    assert payload["error"]["code"] == "validation_error"
    assert payload["meta"]["request_id"]
