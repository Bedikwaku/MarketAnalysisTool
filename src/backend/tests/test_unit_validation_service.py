from uuid import UUID

from app.services.validation_service import ValidationService


def test_walk_forward_payload_fields() -> None:
    service = ValidationService()

    payload = service.run_walk_forward(strategy_id="s1", windows=4)

    UUID(payload["validation_id"])
    assert payload["type"] == "walk_forward"
    assert payload["strategy_id"] == "s1"
    assert payload["windows"] == 4
    assert payload["status"] == "accepted"


def test_leakage_check_payload_fields() -> None:
    service = ValidationService()

    payload = service.run_leakage_check(strategy_id="s2")

    UUID(payload["validation_id"])
    assert payload["type"] == "leakage_check"
    assert payload["strategy_id"] == "s2"
    assert payload["status"] == "accepted"
