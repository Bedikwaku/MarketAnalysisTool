from fastapi.testclient import TestClient


def test_create_and_list_projects(client: TestClient) -> None:
    create_response = client.post(
        "/api/v1/projects",
        json={"name": "Core Research", "description": "Main project"},
    )

    assert create_response.status_code == 200
    created = create_response.json()["data"]
    assert created["name"] == "Core Research"

    list_response = client.get("/api/v1/projects")
    assert list_response.status_code == 200
    items = list_response.json()["data"]
    assert len(items) == 1
    assert items[0]["id"] == created["id"]
