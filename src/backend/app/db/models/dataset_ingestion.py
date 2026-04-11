from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.models.common import TimestampMixin, UUIDPrimaryKeyMixin


class DatasetIngestion(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "dataset_ingestions"

    dataset_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("datasets.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="queued")

    dataset: Mapped["Dataset"] = relationship(back_populates="ingestions")
