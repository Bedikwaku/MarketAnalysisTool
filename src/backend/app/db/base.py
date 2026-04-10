from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


# Import ORM models so metadata is populated for migrations and create_all.
from app.db.models.backtest_run import BacktestRun  # noqa: E402,F401
from app.db.models.idempotency_key import IdempotencyKey  # noqa: E402,F401
from app.db.models.project import Project  # noqa: E402,F401
from app.db.models.strategy import Strategy  # noqa: E402,F401
