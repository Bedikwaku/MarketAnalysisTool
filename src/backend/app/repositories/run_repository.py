from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.backtest_run import BacktestRun


class RunRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create(self, *, project_id: str, strategy_id: str, config: dict) -> BacktestRun:
        run = BacktestRun(
            project_id=project_id,
            strategy_id=strategy_id,
            status="queued",
            config=config,
            metrics={},
        )
        self.db.add(run)
        self.db.commit()
        self.db.refresh(run)
        return run

    def get(self, run_id: str) -> BacktestRun | None:
        return self.db.get(BacktestRun, run_id)

    def update_status(self, run: BacktestRun, status: str) -> BacktestRun:
        run.status = status
        self.db.add(run)
        self.db.commit()
        self.db.refresh(run)
        return run

    def list(self) -> list[BacktestRun]:
        stmt = select(BacktestRun).order_by(BacktestRun.created_at.desc())
        return list(self.db.scalars(stmt).all())
