from sqlalchemy.orm import Session

from app.db.models.paper_account import PaperAccount
from app.db.models.paper_deployment import PaperDeployment


class PaperRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create_account(self, *, provider: str, label: str) -> PaperAccount:
        account = PaperAccount(provider=provider, label=label, status="active")
        self.db.add(account)
        self.db.commit()
        self.db.refresh(account)
        return account

    def create_deployment(self, *, account_id: str, strategy_id: str) -> PaperDeployment:
        deployment = PaperDeployment(account_id=account_id, strategy_id=strategy_id, status="queued")
        self.db.add(deployment)
        self.db.commit()
        self.db.refresh(deployment)
        return deployment

    def get_deployment(self, deployment_id: str) -> PaperDeployment | None:
        return self.db.get(PaperDeployment, deployment_id)
