import hashlib

from sqlalchemy.orm import Session

from app.repositories.paper_repository import PaperRepository


class PaperService:
    def __init__(self, db: Session) -> None:
        self.paper_repository = PaperRepository(db)

    def create_account(self, provider: str, label: str) -> dict:
        account = self.paper_repository.create_account(provider=provider, label=label)
        return {
            "account_id": account.id,
            "provider": account.provider,
            "label": account.label,
            "status": account.status,
            "created_at": account.created_at,
        }

    def create_deployment(self, account_id: str, strategy_id: str) -> dict:
        deployment = self.paper_repository.create_deployment(
            account_id=account_id,
            strategy_id=strategy_id,
        )
        return {
            "deployment_id": deployment.id,
            "account_id": deployment.account_id,
            "strategy_id": deployment.strategy_id,
            "status": deployment.status,
            "created_at": deployment.created_at,
        }

    def get_drift(self, deployment_id: str) -> dict | None:
        deployment = self.paper_repository.get_deployment(deployment_id)
        if deployment is None:
            return None
        drift_score = self._drift_score(
            deployment_id=deployment.id,
            account_id=deployment.account_id,
            strategy_id=deployment.strategy_id,
        )
        threshold = 0.15
        return {
            "deployment_id": deployment.id,
            "drift_score": drift_score,
            "threshold": threshold,
            "status": "within_threshold" if drift_score <= threshold else "above_threshold",
        }

    @staticmethod
    def _drift_score(*, deployment_id: str, account_id: str, strategy_id: str) -> float:
        seed = f"{deployment_id}:{account_id}:{strategy_id}".encode("utf-8")
        raw = int(hashlib.sha256(seed).hexdigest()[:8], 16)
        return round((raw % 2000) / 10000, 4)
