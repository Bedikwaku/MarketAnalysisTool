from datetime import datetime, timezone
from types import SimpleNamespace

from app.services.paper_service import PaperService


class PaperRepositoryStub:
    def __init__(self, *, account, deployment):
        self.account = account
        self.deployment = deployment

    def create_account(self, *, provider: str, label: str):
        self.account.provider = provider
        self.account.label = label
        return self.account

    def create_deployment(self, *, account_id: str, strategy_id: str):
        self.deployment.account_id = account_id
        self.deployment.strategy_id = strategy_id
        return self.deployment

    def get_deployment(self, deployment_id: str):
        if deployment_id == self.deployment.id:
            return self.deployment
        return None


def _build_service() -> PaperService:
    created_at = datetime.now(timezone.utc)
    account = SimpleNamespace(
        id="a1",
        provider="sim",
        label="default",
        status="active",
        created_at=created_at,
    )
    deployment = SimpleNamespace(
        id="d1",
        account_id="a1",
        strategy_id="s1",
        status="queued",
        created_at=created_at,
    )
    service = PaperService(None)
    service.paper_repository = PaperRepositoryStub(account=account, deployment=deployment)
    return service


def test_create_account_returns_active_payload() -> None:
    service = _build_service()

    account = service.create_account(provider="sim", label="default")

    assert account["account_id"] == "a1"
    assert account["provider"] == "sim"
    assert account["label"] == "default"
    assert account["status"] == "active"


def test_create_deployment_and_get_drift() -> None:
    service = _build_service()

    deployment = service.create_deployment(account_id="a1", strategy_id="s1")
    assert deployment["deployment_id"] == "d1"
    assert deployment["status"] == "queued"

    drift = service.get_drift(deployment["deployment_id"])
    assert drift is not None
    assert drift["deployment_id"] == deployment["deployment_id"]
    assert drift["status"] in {"within_threshold", "above_threshold"}

    drift_again = service.get_drift(deployment["deployment_id"])
    assert drift_again == drift


def test_get_drift_returns_none_for_missing_deployment() -> None:
    service = _build_service()
    assert service.get_drift("missing") is None
