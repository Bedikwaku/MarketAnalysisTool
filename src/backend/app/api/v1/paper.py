from fastapi import APIRouter, Depends, Header, Request

from app.api.deps import get_request_id
from app.errors.http_handlers import ApiError
from app.schemas.envelope import success_envelope
from app.schemas.paper import PaperAccountCreate, PaperDeploymentCreate
from app.services.paper_service import PaperService

router = APIRouter(tags=["paper"])
_paper_service = PaperService()


@router.post("/paper/accounts")
def create_paper_account(
    payload: PaperAccountCreate,
    request: Request,
    request_id: str = Depends(get_request_id),
) -> dict:
    data = _paper_service.create_account(payload.provider, payload.label)
    return success_envelope(data=data, request_id=request_id)


@router.post("/paper/deployments")
def create_paper_deployment(
    payload: PaperDeploymentCreate,
    request: Request,
    request_id: str = Depends(get_request_id),
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
) -> dict:
    if not idempotency_key:
        raise ApiError(
            status_code=400,
            code="idempotency_key_required",
            message="Idempotency-Key header is required",
        )
    data = _paper_service.create_deployment(payload.account_id, payload.strategy_id)
    return success_envelope(data=data, request_id=request_id)


@router.get("/paper/deployments/{deployment_id}/drift")
def get_paper_drift(
    deployment_id: str,
    request: Request,
    request_id: str = Depends(get_request_id),
) -> dict:
    data = _paper_service.get_drift(deployment_id)
    if data is None:
        raise ApiError(
            status_code=404,
            code="deployment_not_found",
            message="Deployment was not found",
        )
    return success_envelope(data=data, request_id=request_id)
