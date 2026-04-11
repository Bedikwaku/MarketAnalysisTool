from datetime import datetime, timezone
from types import SimpleNamespace

from app.services.dataset_service import DatasetService


class DatasetRepositoryStub:
    def __init__(self, *, ingestion, listed, fetched):
        self.ingestion = ingestion
        self.listed = listed
        self.fetched = fetched
        self.create_calls: list[tuple[str, str]] = []

    def create_ingestion(self, *, provider: str, asset_class: str):
        self.create_calls.append((provider, asset_class))
        return self.ingestion

    def list_datasets(self):
        return self.listed

    def get_dataset(self, _dataset_id: str):
        return self.fetched


def _build_service(*, ingestion, listed, fetched) -> DatasetService:
    service = DatasetService(None)
    service.dataset_repository = DatasetRepositoryStub(
        ingestion=ingestion,
        listed=listed,
        fetched=fetched,
    )
    return service


def test_dataset_service_create_list_get() -> None:
    created_at = datetime.now(timezone.utc)
    dataset = SimpleNamespace(
        id="d1",
        provider="stooq",
        asset_class="equity",
        version_id="v-123",
        created_at=created_at,
    )
    ingestion = SimpleNamespace(
        id="i1",
        dataset=dataset,
        status="queued",
        created_at=created_at,
    )
    service = _build_service(ingestion=ingestion, listed=[dataset], fetched=dataset)

    created = service.create_ingestion(provider="stooq", asset_class="equity")
    assert created["ingestion_id"] == "i1"
    assert created["dataset_id"] == "d1"
    assert created["status"] == "queued"

    listed = service.list_datasets()
    assert len(listed) == 1
    assert listed[0]["dataset_id"] == "d1"
    assert listed[0]["version_id"] == "v-123"

    fetched = service.get_dataset("d1")
    assert fetched is not None
    assert fetched["dataset_id"] == "d1"
    assert fetched["provider"] == "stooq"


def test_dataset_service_missing_dataset_returns_none() -> None:
    created_at = datetime.now(timezone.utc)
    dataset = SimpleNamespace(
        id="d1",
        provider="stooq",
        asset_class="equity",
        version_id="v-123",
        created_at=created_at,
    )
    ingestion = SimpleNamespace(id="i1", dataset=dataset, status="queued", created_at=created_at)
    service = _build_service(ingestion=ingestion, listed=[], fetched=None)
    assert service.get_dataset("missing") is None
