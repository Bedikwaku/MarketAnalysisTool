from uuid import uuid4


class DatasetService:
    def __init__(self) -> None:
        self._datasets: dict[str, dict] = {}

    def create_ingestion(self, provider: str, asset_class: str) -> dict:
        dataset_id = str(uuid4())
        payload = {
            "dataset_id": dataset_id,
            "provider": provider,
            "asset_class": asset_class,
            "status": "queued",
        }
        self._datasets[dataset_id] = payload
        return payload

    def list_datasets(self) -> list[dict]:
        return list(self._datasets.values())

    def get_dataset(self, dataset_id: str) -> dict | None:
        return self._datasets.get(dataset_id)
