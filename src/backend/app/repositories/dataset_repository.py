from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.models.dataset import Dataset
from app.db.models.dataset_ingestion import DatasetIngestion


class DatasetRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create_ingestion(self, *, provider: str, asset_class: str) -> DatasetIngestion:
        dataset = Dataset(
            provider=provider,
            asset_class=asset_class,
            version_id=f"v-{uuid4().hex[:12]}",
        )
        self.db.add(dataset)
        self.db.flush()

        ingestion = DatasetIngestion(dataset_id=dataset.id, status="queued")
        self.db.add(ingestion)
        self.db.commit()
        self.db.refresh(ingestion)
        return ingestion

    def list_datasets(self) -> list[Dataset]:
        stmt = select(Dataset).order_by(Dataset.created_at.desc())
        return list(self.db.scalars(stmt).all())

    def get_dataset(self, dataset_id: str) -> Dataset | None:
        return self.db.get(Dataset, dataset_id)
