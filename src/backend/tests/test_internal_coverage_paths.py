import asyncio
import json
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from starlette.requests import Request

from app.api import deps as deps_module
from app.db.base import Base
from app.db.models.backtest_run import BacktestRun
from app.db.models.project import Project
from app.db.models.strategy import Strategy
from app.db.session import get_db_session
from app.errors.http_handlers import ApiError, http_exception_handler, unhandled_exception_handler
from app.repositories.run_repository import RunRepository
from app.services.project_service import ProjectService
from app.services.run_service import RunService
from app.services.strategy_service import StrategyService


def test_get_db_yields_from_db_session(monkeypatch) -> None:
    def fake_get_db_session():
        yield "stub-session"

    monkeypatch.setattr(deps_module, "get_db_session", fake_get_db_session)

    assert list(deps_module.get_db()) == ["stub-session"]


def test_get_db_session_closes_session(monkeypatch) -> None:
    class SessionStub:
        closed = False

        def close(self) -> None:
            self.closed = True

    stub = SessionStub()
    monkeypatch.setattr("app.db.session.SessionLocal", lambda: stub)

    generator = get_db_session()
    assert next(generator) is stub
    with pytest.raises(StopIteration):
        next(generator)
    assert stub.closed is True


def test_http_exception_handler_uses_default_message_when_empty_detail() -> None:
    request = Request({"type": "http", "headers": []})
    request.state.request_id = "req-1"

    response = asyncio.run(http_exception_handler(request, HTTPException(status_code=404, detail="")))
    payload = json.loads(response.body)

    assert response.status_code == 404
    assert payload["error"]["code"] == "http_error"
    assert payload["error"]["message"] == "HTTP error"


def test_unhandled_exception_handler_returns_internal_error_envelope() -> None:
    request = Request({"type": "http", "headers": []})
    request.state.request_id = "req-2"

    response = asyncio.run(unhandled_exception_handler(request, ValueError("boom")))
    payload = json.loads(response.body)

    assert response.status_code == 500
    assert payload["error"]["code"] == "internal_server_error"
    assert payload["error"]["details"]["exception"] == "ValueError"


def test_project_service_get_forwards_repository_result() -> None:
    expected = SimpleNamespace(id="p1")

    class ProjectRepoStub:
        def get(self, _project_id: str):
            return expected

    service = ProjectService(None)
    service.project_repository = ProjectRepoStub()

    assert service.get("p1") is expected


def test_strategy_service_list_by_project_raises_when_project_missing() -> None:
    class ProjectRepoStub:
        def get(self, _project_id: str):
            return None

    service = StrategyService(None)
    service.project_repository = ProjectRepoStub()

    with pytest.raises(ApiError) as exc:
        service.list_by_project("missing")

    assert exc.value.status_code == 404
    assert exc.value.code == "project_not_found"


def test_run_service_get_raises_when_run_missing() -> None:
    class RunRepoStub:
        def get(self, _run_id: str):
            return None

    service = RunService(None)
    service.run_repository = RunRepoStub()

    with pytest.raises(ApiError) as exc:
        service.get("missing")

    assert exc.value.status_code == 404
    assert exc.value.code == "run_not_found"


def test_run_repository_list_orders_by_created_at_desc() -> None:
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        future=True,
    )
    SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    project = Project(name="P", description=None)
    db.add(project)
    db.flush()

    strategy = Strategy(project_id=project.id, name="S", description=None, code=None)
    db.add(strategy)
    db.flush()

    older = BacktestRun(
        project_id=project.id,
        strategy_id=strategy.id,
        status="queued",
        config={},
        metrics={},
        created_at=datetime.now(timezone.utc) - timedelta(minutes=5),
        updated_at=datetime.now(timezone.utc) - timedelta(minutes=5),
    )
    newer = BacktestRun(
        project_id=project.id,
        strategy_id=strategy.id,
        status="queued",
        config={},
        metrics={},
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc),
    )
    db.add(older)
    db.add(newer)
    db.commit()

    runs = RunRepository(db).list()

    assert [run.id for run in runs] == [newer.id, older.id]

    db.close()
    Base.metadata.drop_all(bind=engine)
