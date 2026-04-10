from uuid import UUID

from app.services.paper_service import PaperService


def test_create_account_returns_active_stub_payload() -> None:
    service = PaperService()

    account = service.create_account(provider="sim", label="default")

    UUID(account["account_id"])
    assert account["provider"] == "sim"
    assert account["label"] == "default"
    assert account["status"] == "active"


def test_create_deployment_and_get_drift() -> None:
    service = PaperService()

    deployment = service.create_deployment(account_id="a1", strategy_id="s1")
    UUID(deployment["deployment_id"])
    assert deployment["status"] == "queued"

    drift = service.get_drift(deployment["deployment_id"])
    assert drift is not None
    assert drift["deployment_id"] == deployment["deployment_id"]
    assert drift["status"] == "within_threshold"


def test_get_drift_returns_none_for_missing_deployment() -> None:
    service = PaperService()
    assert service.get_drift("missing") is None
