from sqlalchemy.orm import Session

from app.errors.http_handlers import ApiError
from app.repositories.project_repository import ProjectRepository
from app.repositories.run_repository import RunRepository
from app.repositories.strategy_repository import StrategyRepository
from app.schemas.run import RunCreate


_ALLOWED_CANCEL_FROM = {"created", "queued", "running"}


class RunService:
    def __init__(self, db: Session) -> None:
        self.project_repository = ProjectRepository(db)
        self.strategy_repository = StrategyRepository(db)
        self.run_repository = RunRepository(db)

    def create(self, payload: RunCreate):
        project = self.project_repository.get(payload.project_id)
        if project is None:
            raise ApiError(
                status_code=404,
                code="project_not_found",
                message="Project was not found",
            )

        strategy = self.strategy_repository.get(payload.strategy_id)
        if strategy is None or strategy.project_id != payload.project_id:
            raise ApiError(
                status_code=404,
                code="strategy_not_found",
                message="Strategy was not found for this project",
            )

        return self.run_repository.create(
            project_id=payload.project_id,
            strategy_id=payload.strategy_id,
            config=payload.config,
        )

    def get(self, run_id: str):
        run = self.run_repository.get(run_id)
        if run is None:
            raise ApiError(
                status_code=404,
                code="run_not_found",
                message="Run was not found",
            )
        return run

    def cancel(self, run_id: str):
        run = self.get(run_id)
        if run.status not in _ALLOWED_CANCEL_FROM:
            raise ApiError(
                status_code=409,
                code="invalid_transition",
                message=f"Cannot cancel run in '{run.status}' status",
            )
        return self.run_repository.update_status(run, "canceled")

    def list(self, *, project_id: str | None = None, strategy_id: str | None = None):
        return self.run_repository.list(project_id=project_id, strategy_id=strategy_id)

    def tearsheet(self, run_id: str) -> dict:
        run = self.get(run_id)
        return {
            "run_id": run.id,
            "status": run.status,
            "summary": {
                "return_pct": run.metrics.get("return_pct", 0.0),
                "sharpe": run.metrics.get("sharpe", 0.0),
                "max_drawdown_pct": run.metrics.get("max_drawdown_pct", 0.0),
            },
            "note": "Sprint 1 placeholder tearsheet payload",
        }
