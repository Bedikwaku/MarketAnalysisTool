from datetime import datetime, timezone
from types import SimpleNamespace

from app.services.validation_service import ValidationService


class ValidationRepositoryStub:
    def __init__(self, records):
        self.records = records
        self.calls = []

    def create(self, *, strategy_id: str, validation_type: str, request_summary: dict):
        self.calls.append((strategy_id, validation_type, request_summary))
        return self.records[validation_type]


def _build_service(records) -> ValidationService:
    service = ValidationService(None)
    service.validation_repository = ValidationRepositoryStub(records)
    return service


def test_walk_forward_payload_fields() -> None:
    created_at = datetime.now(timezone.utc)
    walk_record = SimpleNamespace(
        id="v1",
        strategy_id="s1",
        validation_type="walk_forward",
        status="accepted",
        request_summary={"windows": 4},
        result={"status": "pending"},
        created_at=created_at,
    )
    leakage_record = SimpleNamespace(
        id="v2",
        strategy_id="s2",
        validation_type="leakage_check",
        status="accepted",
        request_summary={"check": "leakage"},
        result={"status": "pending"},
        created_at=created_at,
    )
    service = _build_service({"walk_forward": walk_record, "leakage_check": leakage_record})

    payload = service.run_walk_forward(strategy_id="s1", windows=4)

    assert payload["validation_id"] == "v1"
    assert payload["type"] == "walk_forward"
    assert payload["strategy_id"] == "s1"
    assert payload["status"] == "accepted"
    assert payload["request_summary"] == {"windows": 4}
    assert payload["result"] == {"status": "pending"}


def test_leakage_check_payload_fields() -> None:
    created_at = datetime.now(timezone.utc)
    walk_record = SimpleNamespace(
        id="v1",
        strategy_id="s1",
        validation_type="walk_forward",
        status="accepted",
        request_summary={"windows": 4},
        result={"status": "pending"},
        created_at=created_at,
    )
    leakage_record = SimpleNamespace(
        id="v2",
        strategy_id="s2",
        validation_type="leakage_check",
        status="accepted",
        request_summary={"check": "leakage"},
        result={"status": "pending"},
        created_at=created_at,
    )
    service = _build_service({"walk_forward": walk_record, "leakage_check": leakage_record})

    payload = service.run_leakage_check(strategy_id="s2")

    assert payload["validation_id"] == "v2"
    assert payload["type"] == "leakage_check"
    assert payload["strategy_id"] == "s2"
    assert payload["status"] == "accepted"
    assert payload["request_summary"] == {"check": "leakage"}
    assert payload["result"] == {"status": "pending"}
