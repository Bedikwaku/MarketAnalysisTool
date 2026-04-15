import logging

from fastapi.testclient import TestClient


def test_access_log_includes_request_metadata(
    client: TestClient, caplog
) -> None:
    caplog.set_level(logging.INFO, logger="app.access")

    response = client.get("/api/v1/health", headers={"X-Request-ID": "req-log-1"})

    assert response.status_code == 200

    messages = [
        record.message for record in caplog.records if record.name == "app.access"
    ]
    assert any(
        "request_completed" in message
        and "path=/api/v1/health" in message
        and "status=200" in message
        and "request_id=req-log-1" in message
        for message in messages
    )