from app.schemas.envelope import error_envelope, success_envelope


def test_success_envelope_shape() -> None:
    payload = {"id": "p1", "name": "Project 1"}
    response = success_envelope(payload, request_id="req-1")

    assert response == {
        "data": payload,
        "meta": {"request_id": "req-1"},
        "error": None,
    }


def test_error_envelope_shape() -> None:
    response = error_envelope(
        request_id="req-2",
        code="project_not_found",
        message="Project was not found",
        details={"project_id": "p-missing"},
    )

    assert response["data"] is None
    assert response["meta"]["request_id"] == "req-2"
    assert response["error"]["code"] == "project_not_found"
    assert response["error"]["details"]["project_id"] == "p-missing"
