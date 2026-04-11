from fastapi.testclient import TestClient


def test_dataset_ingestion_and_lookup(client: TestClient) -> None:
    create_response = client.post(
        "/api/v1/datasets/ingestions",
        json={"provider": "stooq", "asset_class": "equity"},
    )
    assert create_response.status_code == 200
    ingestion = create_response.json()["data"]
    assert ingestion["status"] == "queued"
    assert ingestion["ingestion_id"]
    assert ingestion["dataset_id"]
    assert ingestion["version_id"]

    list_response = client.get("/api/v1/datasets")
    assert list_response.status_code == 200
    datasets = list_response.json()["data"]
    assert len(datasets) == 1
    assert datasets[0]["dataset_id"] == ingestion["dataset_id"]
    assert datasets[0]["provider"] == "stooq"
    assert datasets[0]["asset_class"] == "equity"

    get_response = client.get(f"/api/v1/datasets/{ingestion['dataset_id']}")
    assert get_response.status_code == 200
    assert get_response.json()["data"]["dataset_id"] == ingestion["dataset_id"]


def test_get_dataset_not_found_returns_error_envelope(client: TestClient) -> None:
    response = client.get("/api/v1/datasets/not-real")

    assert response.status_code == 404
    payload = response.json()
    assert payload["data"] is None
    assert payload["error"]["code"] == "dataset_not_found"
