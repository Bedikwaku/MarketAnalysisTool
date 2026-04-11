from sqlalchemy.orm import Session

from app.repositories.dataset_repository import DatasetRepository

class DatasetService:
    def __init__(self, db: Session) -> None:
        self.dataset_repository = DatasetRepository(db)

    def create_ingestion(self, provider: str, asset_class: str) -> dict:
        ingestion = self.dataset_repository.create_ingestion(provider=provider, asset_class=asset_class)
        dataset = ingestion.dataset
        return {
            "ingestion_id": ingestion.id,
            "dataset_id": dataset.id,
            "provider": provider,
            "asset_class": asset_class,
            "version_id": dataset.version_id,
            "status": ingestion.status,
            "created_at": ingestion.created_at,
        }

    def list_datasets(self) -> list[dict]:
        datasets = self.dataset_repository.list_datasets()
        return [
            {
                "dataset_id": dataset.id,
                "provider": dataset.provider,
                "asset_class": dataset.asset_class,
                "version_id": dataset.version_id,
                "created_at": dataset.created_at,
            }
            for dataset in datasets
        ]

    def get_dataset(self, dataset_id: str) -> dict | None:
        dataset = self.dataset_repository.get_dataset(dataset_id)
        if dataset is None:
            return None
        return {
            "dataset_id": dataset.id,
            "provider": dataset.provider,
            "asset_class": dataset.asset_class,
            "version_id": dataset.version_id,
            "created_at": dataset.created_at,
        }
