from fastapi import APIRouter, Depends, Request

from app.api.deps import get_request_id
from app.errors.http_handlers import ApiError
from app.schemas.dataset import DatasetIngestionCreate
from app.schemas.envelope import success_envelope
from app.services.dataset_service import DatasetService

router = APIRouter(tags=["datasets"])
_dataset_service = DatasetService()


@router.post("/datasets/ingestions")
def create_dataset_ingestion(
    payload: DatasetIngestionCreate,
    request: Request,
    request_id: str = Depends(get_request_id),
) -> dict:
    data = _dataset_service.create_ingestion(payload.provider, payload.asset_class)
    return success_envelope(data=data, request_id=request_id)


@router.get("/datasets")
def list_datasets(
    request: Request,
    request_id: str = Depends(get_request_id),
) -> dict:
    data = _dataset_service.list_datasets()
    return success_envelope(data=data, request_id=request_id)


@router.get("/datasets/{dataset_id}")
def get_dataset(
    dataset_id: str,
    request: Request,
    request_id: str = Depends(get_request_id),
) -> dict:
    data = _dataset_service.get_dataset(dataset_id)
    if data is None:
        raise ApiError(status_code=404, code="dataset_not_found", message="Dataset was not found")
    return success_envelope(data=data, request_id=request_id)
