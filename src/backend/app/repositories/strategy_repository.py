from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.strategy import Strategy


class StrategyRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create(
        self,
        *,
        project_id: str,
        name: str,
        description: str | None,
        code: str | None,
    ) -> Strategy:
        strategy = Strategy(
            project_id=project_id,
            name=name,
            description=description,
            code=code,
        )
        self.db.add(strategy)
        self.db.commit()
        self.db.refresh(strategy)
        return strategy

    def list_by_project(self, project_id: str) -> list[Strategy]:
        stmt = (
            select(Strategy)
            .where(Strategy.project_id == project_id)
            .order_by(Strategy.created_at.desc())
        )
        return list(self.db.scalars(stmt).all())

    def get(self, strategy_id: str) -> Strategy | None:
        return self.db.get(Strategy, strategy_id)
