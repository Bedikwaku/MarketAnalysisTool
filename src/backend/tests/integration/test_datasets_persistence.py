import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.base import Base
from app.db import models_registry as _models_registry  # noqa: F401
from app.services.dataset_service import DatasetService

pytestmark = pytest.mark.integration


def test_dataset_records_survive_engine_restart(tmp_path) -> None:
    db_path = tmp_path / "datasets_persistence.db"
    url = f"sqlite+pysqlite:///{db_path.as_posix()}"

    engine = create_engine(url, future=True)
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        service = DatasetService(db)
        created = service.create_ingestion(provider="stooq", asset_class="equity")
        dataset_id = created["dataset_id"]

    engine.dispose()

    restarted_engine = create_engine(url, future=True)
    RestartedSessionLocal = sessionmaker(bind=restarted_engine, autoflush=False, autocommit=False)

    with RestartedSessionLocal() as db:
        service = DatasetService(db)
        listed = service.list_datasets()
        fetched = service.get_dataset(dataset_id)

    restarted_engine.dispose()

    assert len(listed) == 1
    assert listed[0]["dataset_id"] == dataset_id
    assert fetched is not None
    assert fetched["dataset_id"] == dataset_id
    assert fetched["provider"] == "stooq"
