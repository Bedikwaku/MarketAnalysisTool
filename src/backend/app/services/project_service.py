from sqlalchemy.orm import Session

from app.repositories.project_repository import ProjectRepository
from app.schemas.project import ProjectCreate


class ProjectService:
    def __init__(self, db: Session) -> None:
        self.project_repository = ProjectRepository(db)

    def create(self, payload: ProjectCreate):
        return self.project_repository.create(
            name=payload.name,
            description=payload.description,
        )

    def list(self):
        return self.project_repository.list()

    def get(self, project_id: str):
        return self.project_repository.get(project_id)
