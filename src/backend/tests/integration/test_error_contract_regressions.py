import pytest
from fastapi.testclient import TestClient

pytestmark = pytest.mark.integration


def _assert_error_contract(payload: dict, expected_code: str, request_id: str) -> None:
    assert payload["data"] is None
    assert payload["error"]["code"] == expected_code
    assert payload["error"]["message"]
    assert payload["meta"]["request_id"] == request_id


def test_dataset_not_found_error_contract(client: TestClient, request_id_header: dict[str, str]) -> None:
    response = client.get("/api/v1/datasets/does-not-exist", headers=request_id_header)

    assert response.status_code == 404
    _assert_error_contract(response.json(), "dataset_not_found", "req-fixed-001")
    assert response.headers["X-Request-ID"] == "req-fixed-001"


def test_paper_deployment_not_found_error_contract(
    client: TestClient,
    request_id_header: dict[str, str],
) -> None:
    response = client.get("/api/v1/paper/deployments/does-not-exist/drift", headers=request_id_header)

    assert response.status_code == 404
    _assert_error_contract(response.json(), "deployment_not_found", "req-fixed-001")
    assert response.headers["X-Request-ID"] == "req-fixed-001"


def test_validation_error_contract_includes_request_id(
    client: TestClient,
    request_id_header: dict[str, str],
) -> None:
    response = client.post(
        "/api/v1/validation/walk-forward",
        headers=request_id_header,
        json={"strategy_id": "s1", "windows": 0},
    )

    assert response.status_code == 422
    _assert_error_contract(response.json(), "validation_error", "req-fixed-001")
    assert response.headers["X-Request-ID"] == "req-fixed-001"
