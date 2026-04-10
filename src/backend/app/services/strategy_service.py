from sqlalchemy.orm import Session

from app.errors.http_handlers import ApiError
from app.repositories.project_repository import ProjectRepository
from app.repositories.strategy_repository import StrategyRepository
from app.schemas.strategy import StrategyCreate


class StrategyService:
    def __init__(self, db: Session) -> None:
        self.project_repository = ProjectRepository(db)
        self.strategy_repository = StrategyRepository(db)

    def create(self, project_id: str, payload: StrategyCreate):
        project = self.project_repository.get(project_id)
        if project is None:
            raise ApiError(
                status_code=404,
                code="project_not_found",
                message="Project was not found",
            )

        return self.strategy_repository.create(
            project_id=project_id,
            name=payload.name,
            description=payload.description,
            code=payload.code,
        )

    def list_by_project(self, project_id: str):
        project = self.project_repository.get(project_id)
        if project is None:
            raise ApiError(
                status_code=404,
                code="project_not_found",
                message="Project was not found",
            )

        return self.strategy_repository.list_by_project(project_id)
