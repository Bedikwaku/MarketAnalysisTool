import hashlib
import json

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.backtest_run import BacktestRun


class RunRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create(self, *, project_id: str, strategy_id: str, config: dict) -> BacktestRun:
        config_hash = hashlib.sha256(
            json.dumps(config, sort_keys=True, separators=(",", ":")).encode("utf-8")
        ).hexdigest()
        dataset_version = str(config.get("dataset_version", "unknown"))
        seed_value = config.get("seed", 0)
        seed = seed_value if isinstance(seed_value, int) else 0

        run = BacktestRun(
            project_id=project_id,
            strategy_id=strategy_id,
            status="queued",
            dataset_version=dataset_version,
            config_hash=config_hash,
            seed=seed,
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

    def list(
        self,
        *,
        project_id: str | None = None,
        strategy_id: str | None = None,
    ) -> list[BacktestRun]:
        stmt = select(BacktestRun)
        if project_id:
            stmt = stmt.where(BacktestRun.project_id == project_id)
        if strategy_id:
            stmt = stmt.where(BacktestRun.strategy_id == strategy_id)
        stmt = stmt.order_by(BacktestRun.created_at.desc())
        return list(self.db.scalars(stmt).all())
