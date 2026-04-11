from fastapi import APIRouter, Depends, Header, Request
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_request_id
from app.errors.http_handlers import ApiError
from app.schemas.envelope import success_envelope
from app.schemas.paper import PaperAccountCreate, PaperDeploymentCreate
from app.services.idempotency_service import IdempotencyService
from app.services.paper_service import PaperService

router = APIRouter(tags=["paper"])


@router.post("/paper/accounts")
def create_paper_account(
    payload: PaperAccountCreate,
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
) -> dict:
    service = PaperService(db)
    data = service.create_account(payload.provider, payload.label)
    return success_envelope(data=data, request_id=request_id)


@router.post("/paper/deployments")
def create_paper_deployment(
    payload: PaperDeploymentCreate,
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
) -> dict:
    if not idempotency_key:
        raise ApiError(
            status_code=400,
            code="idempotency_key_required",
            message="Idempotency-Key header is required",
        )

    endpoint = "/api/v1/paper/deployments"
    idem = IdempotencyService(db)
    existing = idem.get_saved_response(key=idempotency_key, endpoint=endpoint)
    if existing is not None:
        return success_envelope(data=existing, request_id=request_id)

    service = PaperService(db)
    data = service.create_deployment(payload.account_id, payload.strategy_id)
    response_payload = jsonable_encoder(data)
    idem.save_response(
        key=idempotency_key,
        endpoint=endpoint,
        resource_type="paper_deployment",
        resource_id=data["deployment_id"],
        response_body=response_payload,
    )
    return success_envelope(data=response_payload, request_id=request_id)


@router.get("/paper/deployments/{deployment_id}/drift")
def get_paper_drift(
    deployment_id: str,
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
) -> dict:
    service = PaperService(db)
    data = service.get_drift(deployment_id)
    if data is None:
        raise ApiError(
            status_code=404,
            code="deployment_not_found",
            message="Deployment was not found",
        )
    return success_envelope(data=data, request_id=request_id)
