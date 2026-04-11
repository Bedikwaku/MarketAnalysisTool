from sqlalchemy import JSON, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.db.models.common import TimestampMixin, UUIDPrimaryKeyMixin


class ValidationRun(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "validation_runs"

    strategy_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    validation_type: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="accepted")
    request_summary: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    result: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
