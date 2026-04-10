from uuid import UUID

from app.services.dataset_service import DatasetService


def test_dataset_service_create_list_get() -> None:
    service = DatasetService()

    created = service.create_ingestion(provider="stooq", asset_class="equity")
    UUID(created["dataset_id"])
    assert created["status"] == "queued"

    listed = service.list_datasets()
    assert len(listed) == 1
    assert listed[0]["dataset_id"] == created["dataset_id"]

    fetched = service.get_dataset(created["dataset_id"])
    assert fetched == created


def test_dataset_service_missing_dataset_returns_none() -> None:
    service = DatasetService()
    assert service.get_dataset("missing") is None
