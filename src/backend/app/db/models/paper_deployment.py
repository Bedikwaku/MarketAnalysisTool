from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.models.common import TimestampMixin, UUIDPrimaryKeyMixin


class PaperDeployment(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "paper_deployments"

    account_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("paper_accounts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    strategy_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="queued")

    account: Mapped["PaperAccount"] = relationship(back_populates="deployments")
