# Import ORM models so SQLAlchemy metadata includes all tables.
from app.db.models.backtest_run import BacktestRun  # noqa: F401
from app.db.models.dataset import Dataset  # noqa: F401
from app.db.models.dataset_ingestion import DatasetIngestion  # noqa: F401
from app.db.models.idempotency_key import IdempotencyKey  # noqa: F401
from app.db.models.paper_account import PaperAccount  # noqa: F401
from app.db.models.paper_deployment import PaperDeployment  # noqa: F401
from app.db.models.project import Project  # noqa: F401
from app.db.models.strategy import Strategy  # noqa: F401
from app.db.models.validation_run import ValidationRun  # noqa: F401
