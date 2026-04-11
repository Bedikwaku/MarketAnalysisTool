import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.base import Base
from app.db import models_registry as _models_registry  # noqa: F401
from app.db.models.validation_run import ValidationRun
from app.services.validation_service import ValidationService

pytestmark = pytest.mark.integration


def test_validation_runs_persist_across_engine_restart(tmp_path) -> None:
    db_path = tmp_path / "validation_persistence.db"
    url = f"sqlite+pysqlite:///{db_path.as_posix()}"

    engine = create_engine(url, future=True)
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        service = ValidationService(db)
        walk_payload = service.run_walk_forward(strategy_id="s1", windows=5)
        validation_id = walk_payload["validation_id"]

    engine.dispose()

    restarted_engine = create_engine(url, future=True)
    RestartedSessionLocal = sessionmaker(bind=restarted_engine, autoflush=False, autocommit=False)

    with RestartedSessionLocal() as db:
        service = ValidationService(db)
        leakage_payload = service.run_leakage_check(strategy_id="s1")
        walk_after_restart = db.get(ValidationRun, validation_id)

    restarted_engine.dispose()

    assert leakage_payload["type"] == "leakage_check"
    assert walk_after_restart is not None
    assert walk_after_restart.id == validation_id
    assert walk_after_restart.validation_type == "walk_forward"
