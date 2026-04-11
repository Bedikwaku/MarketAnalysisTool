import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.base import Base
from app.db import models_registry as _models_registry  # noqa: F401
from app.services.paper_service import PaperService

pytestmark = pytest.mark.integration


def test_paper_records_persist_and_drift_is_deterministic(tmp_path) -> None:
    db_path = tmp_path / "paper_persistence.db"
    url = f"sqlite+pysqlite:///{db_path.as_posix()}"

    engine = create_engine(url, future=True)
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        service = PaperService(db)
        account = service.create_account(provider="sim", label="persist")
        deployment = service.create_deployment(account_id=account["account_id"], strategy_id="strat-1")
        deployment_id = deployment["deployment_id"]
        drift_before_restart = service.get_drift(deployment_id)

    engine.dispose()

    restarted_engine = create_engine(url, future=True)
    RestartedSessionLocal = sessionmaker(bind=restarted_engine, autoflush=False, autocommit=False)

    with RestartedSessionLocal() as db:
        service = PaperService(db)
        drift_after_restart = service.get_drift(deployment_id)

    restarted_engine.dispose()

    assert drift_before_restart is not None
    assert drift_after_restart is not None
    assert drift_after_restart == drift_before_restart
