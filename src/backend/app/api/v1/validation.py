from fastapi import APIRouter, Depends, Request

from app.api.deps import get_request_id
from app.schemas.envelope import success_envelope
from app.schemas.validation import LeakageCheckRequest, WalkForwardRequest
from app.services.validation_service import ValidationService

router = APIRouter(tags=["validation"])
_validation_service = ValidationService()


@router.post("/validation/walk-forward")
def run_walk_forward(
    payload: WalkForwardRequest,
    request: Request,
    request_id: str = Depends(get_request_id),
) -> dict:
    data = _validation_service.run_walk_forward(payload.strategy_id, payload.windows)
    return success_envelope(data=data, request_id=request_id)


@router.post("/validation/leakage-check")
def run_leakage_check(
    payload: LeakageCheckRequest,
    request: Request,
    request_id: str = Depends(get_request_id),
) -> dict:
    data = _validation_service.run_leakage_check(payload.strategy_id)
    return success_envelope(data=data, request_id=request_id)
