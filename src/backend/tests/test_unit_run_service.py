from types import SimpleNamespace

import pytest

from app.errors.http_handlers import ApiError
from app.schemas.run import RunCreate
from app.services.run_service import RunService


class ProjectRepoStub:
    def __init__(self, project):
        self.project = project

    def get(self, _project_id: str):
        return self.project


class StrategyRepoStub:
    def __init__(self, strategy):
        self.strategy = strategy

    def get(self, _strategy_id: str):
        return self.strategy


class RunRepoStub:
    def __init__(self, run):
        self.run = run
        self.updated_status = None
        self.list_args = None

    def create(self, *, project_id: str, strategy_id: str, config: dict):
        self.run.project_id = project_id
        self.run.strategy_id = strategy_id
        self.run.config = config
        return self.run

    def get(self, _run_id: str):
        return self.run

    def update_status(self, run, status: str):
        self.updated_status = status
        run.status = status
        return run

    def list(self, *, project_id: str | None = None, strategy_id: str | None = None):
        self.list_args = {"project_id": project_id, "strategy_id": strategy_id}
        return [self.run]


def _build_service(project, strategy, run):
    service = RunService(None)
    service.project_repository = ProjectRepoStub(project)
    service.strategy_repository = StrategyRepoStub(strategy)
    service.run_repository = RunRepoStub(run)
    return service


def test_create_raises_when_project_missing() -> None:
    run = SimpleNamespace(id="r1", status="queued", metrics={})
    strategy = SimpleNamespace(id="s1", project_id="p1")
    service = _build_service(project=None, strategy=strategy, run=run)

    with pytest.raises(ApiError) as exc:
        service.create(RunCreate(project_id="p1", strategy_id="s1", config={}))

    assert exc.value.status_code == 404
    assert exc.value.code == "project_not_found"


def test_create_raises_when_strategy_project_mismatch() -> None:
    run = SimpleNamespace(id="r1", status="queued", metrics={})
    project = SimpleNamespace(id="p1")
    strategy = SimpleNamespace(id="s1", project_id="p2")
    service = _build_service(project=project, strategy=strategy, run=run)

    with pytest.raises(ApiError) as exc:
        service.create(RunCreate(project_id="p1", strategy_id="s1", config={}))

    assert exc.value.status_code == 404
    assert exc.value.code == "strategy_not_found"


def test_cancel_raises_for_invalid_status() -> None:
    run = SimpleNamespace(id="r1", status="completed", metrics={})
    project = SimpleNamespace(id="p1")
    strategy = SimpleNamespace(id="s1", project_id="p1")
    service = _build_service(project=project, strategy=strategy, run=run)

    with pytest.raises(ApiError) as exc:
        service.cancel("r1")

    assert exc.value.status_code == 409
    assert exc.value.code == "invalid_transition"


def test_cancel_updates_status_for_allowed_state() -> None:
    run = SimpleNamespace(id="r1", status="queued", metrics={})
    project = SimpleNamespace(id="p1")
    strategy = SimpleNamespace(id="s1", project_id="p1")
    service = _build_service(project=project, strategy=strategy, run=run)

    updated = service.cancel("r1")

    assert updated.status == "canceled"
    assert service.run_repository.updated_status == "canceled"


def test_tearsheet_uses_metric_defaults() -> None:
    run = SimpleNamespace(id="r1", status="queued", metrics={"return_pct": 1.5})
    project = SimpleNamespace(id="p1")
    strategy = SimpleNamespace(id="s1", project_id="p1")
    service = _build_service(project=project, strategy=strategy, run=run)

    payload = service.tearsheet("r1")

    assert payload["run_id"] == "r1"
    assert payload["summary"]["return_pct"] == 1.5
    assert payload["summary"]["sharpe"] == 0.0
    assert payload["summary"]["max_drawdown_pct"] == 0.0


def test_list_forwards_optional_filters_to_repository() -> None:
    run = SimpleNamespace(id="r1", status="queued", metrics={})
    project = SimpleNamespace(id="p1")
    strategy = SimpleNamespace(id="s1", project_id="p1")
    service = _build_service(project=project, strategy=strategy, run=run)

    items = service.list(project_id="p1", strategy_id="s1")

    assert len(items) == 1
    assert items[0].id == "r1"
    assert service.run_repository.list_args == {"project_id": "p1", "strategy_id": "s1"}
