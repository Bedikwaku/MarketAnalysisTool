from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_request_id
from app.schemas.envelope import success_envelope
from app.schemas.project import ProjectCreate, ProjectOut
from app.services.project_service import ProjectService

router = APIRouter(tags=["projects"])


@router.post("/projects")
def create_project(
    payload: ProjectCreate,
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
) -> dict:
    service = ProjectService(db)
    project = service.create(payload)
    data = ProjectOut.model_validate(project).model_dump(mode="json")
    return success_envelope(data=data, request_id=request_id)


@router.get("/projects")
def list_projects(
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
) -> dict:
    service = ProjectService(db)
    projects = service.list()
    data = [ProjectOut.model_validate(item).model_dump(mode="json") for item in projects]
    return success_envelope(data=data, request_id=request_id)
