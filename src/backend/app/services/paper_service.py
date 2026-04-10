from uuid import uuid4


class PaperService:
    def __init__(self) -> None:
        self._deployments: dict[str, dict] = {}

    def create_account(self, provider: str, label: str) -> dict:
        return {
            "account_id": str(uuid4()),
            "provider": provider,
            "label": label,
            "status": "active",
            "note": "Sprint 1 stub response",
        }

    def create_deployment(self, account_id: str, strategy_id: str) -> dict:
        deployment_id = str(uuid4())
        payload = {
            "deployment_id": deployment_id,
            "account_id": account_id,
            "strategy_id": strategy_id,
            "status": "queued",
            "note": "Sprint 1 stub response",
        }
        self._deployments[deployment_id] = payload
        return payload

    def get_drift(self, deployment_id: str) -> dict | None:
        deployment = self._deployments.get(deployment_id)
        if deployment is None:
            return None
        return {
            "deployment_id": deployment_id,
            "drift_score": 0.0,
            "threshold": 0.15,
            "status": "within_threshold",
            "note": "Sprint 1 stub response",
        }
