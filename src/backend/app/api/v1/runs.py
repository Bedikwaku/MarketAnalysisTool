from fastapi import APIRouter, Depends, Header, Request
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_request_id
from app.errors.http_handlers import ApiError
from app.schemas.envelope import success_envelope
from app.schemas.run import RunCreate, RunOut
from app.services.idempotency_service import IdempotencyService
from app.services.run_service import RunService

router = APIRouter(tags=["runs"])


@router.post("/runs")
def create_run(
    payload: RunCreate,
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

    endpoint = "/api/v1/runs"
    idem = IdempotencyService(db)
    existing = idem.get_saved_response(key=idempotency_key, endpoint=endpoint)
    if existing is not None:
        return success_envelope(data=existing, request_id=request_id)

    service = RunService(db)
    run = service.create(payload)
    run_payload = RunOut.model_validate(run).model_dump(mode="json")

    idem.save_response(
        key=idempotency_key,
        endpoint=endpoint,
        resource_type="run",
        resource_id=run.id,
        response_body=run_payload,
    )
    return success_envelope(data=run_payload, request_id=request_id)


@router.get("/runs")
def list_runs(
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
    project_id: str | None = None,
    strategy_id: str | None = None,
) -> dict:
    service = RunService(db)
    runs = service.list(project_id=project_id, strategy_id=strategy_id)
    data = [RunOut.model_validate(run).model_dump(mode="json") for run in runs]
    return success_envelope(data=data, request_id=request_id)


@router.get("/runs/{run_id}")
def get_run(
    run_id: str,
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
) -> dict:
    service = RunService(db)
    run = service.get(run_id)
    data = RunOut.model_validate(run).model_dump(mode="json")
    return success_envelope(data=data, request_id=request_id)


@router.post("/runs/{run_id}/cancel")
def cancel_run(
    run_id: str,
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
) -> dict:
    service = RunService(db)
    run = service.cancel(run_id)
    data = RunOut.model_validate(run).model_dump(mode="json")
    return success_envelope(data=data, request_id=request_id)


@router.get("/runs/{run_id}/tearsheet")
def get_tearsheet(
    run_id: str,
    request: Request,
    db: Session = Depends(get_db),
    request_id: str = Depends(get_request_id),
) -> dict:
    service = RunService(db)
    data = service.tearsheet(run_id)
    return success_envelope(data=data, request_id=request_id)
