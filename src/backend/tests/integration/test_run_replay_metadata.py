import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.base import Base
from app.db.models.project import Project
from app.db.models.strategy import Strategy
from app.db import models_registry as _models_registry  # noqa: F401
from app.repositories.run_repository import RunRepository

pytestmark = pytest.mark.integration


def test_run_replay_metadata_is_immutable_after_status_update(tmp_path) -> None:
    db_path = tmp_path / "run_replay_metadata.db"
    url = f"sqlite+pysqlite:///{db_path.as_posix()}"

    engine = create_engine(url, future=True)
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        project = Project(name="P", description=None)
        db.add(project)
        db.flush()

        strategy = Strategy(project_id=project.id, name="S", description=None, code=None)
        db.add(strategy)
        db.commit()

        repository = RunRepository(db)
        created = repository.create(
            project_id=project.id,
            strategy_id=strategy.id,
            config={"seed": 123, "dataset_version": "v-2026-04"},
        )

        original_dataset_version = created.dataset_version
        original_config_hash = created.config_hash
        original_seed = created.seed

        updated = repository.update_status(created, "canceled")

    engine.dispose()

    assert updated.status == "canceled"
    assert updated.dataset_version == original_dataset_version
    assert updated.config_hash == original_config_hash
    assert updated.seed == original_seed
