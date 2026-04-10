from fastapi.testclient import TestClient


def test_dataset_ingestion_and_lookup(client: TestClient) -> None:
    create_response = client.post(
        "/api/v1/datasets/ingestions",
        json={"provider": "stooq", "asset_class": "equity"},
    )
    assert create_response.status_code == 200
    dataset = create_response.json()["data"]

    list_response = client.get("/api/v1/datasets")
    assert list_response.status_code == 200
    assert len(list_response.json()["data"]) == 1

    get_response = client.get(f"/api/v1/datasets/{dataset['dataset_id']}")
    assert get_response.status_code == 200
    assert get_response.json()["data"]["dataset_id"] == dataset["dataset_id"]
