# Import ORM models so SQLAlchemy metadata includes all tables.
from app.db.models.backtest_run import BacktestRun  # noqa: F401
from app.db.models.idempotency_key import IdempotencyKey  # noqa: F401
from app.db.models.project import Project  # noqa: F401
from app.db.models.strategy import Strategy  # noqa: F401
