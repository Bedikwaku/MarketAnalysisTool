from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_request_id
from app.schemas.envelope import success_envelope
from app.schemas.strategy import StrategyCreate, StrategyOut
from app.services.strategy_service import StrategyService

router = APIRouter(tags=["strategies"])


@router.post("/projects/{project_id}/strategies")
def create_strategy(
    project_id: str,
    payload: StrategyCreate,
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
) -> dict:
    service = StrategyService(db)
    strategy = service.create(project_id, payload)
    data = StrategyOut.model_validate(strategy).model_dump(mode="json")
    return success_envelope(data=data, request_id=request_id)


@router.get("/projects/{project_id}/strategies")
def list_strategies(
    project_id: str,
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
) -> dict:
    service = StrategyService(db)
    items = service.list_by_project(project_id)
    data = [StrategyOut.model_validate(item).model_dump(mode="json") for item in items]
    return success_envelope(data=data, request_id=request_id)
