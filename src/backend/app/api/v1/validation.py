from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_request_id
from app.schemas.envelope import success_envelope
from app.schemas.validation import LeakageCheckRequest, WalkForwardRequest
from app.services.validation_service import ValidationService

router = APIRouter(tags=["validation"])


@router.post("/validation/walk-forward")
def run_walk_forward(
    payload: WalkForwardRequest,
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
) -> dict:
    service = ValidationService(db)
    data = service.run_walk_forward(payload.strategy_id, payload.windows)
    return success_envelope(data=data, request_id=request_id)


@router.post("/validation/leakage-check")
def run_leakage_check(
    payload: LeakageCheckRequest,
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
) -> dict:
    service = ValidationService(db)
    data = service.run_leakage_check(payload.strategy_id)
    return success_envelope(data=data, request_id=request_id)
