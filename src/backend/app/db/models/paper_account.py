from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.db.models.common import TimestampMixin, UUIDPrimaryKeyMixin


class PaperAccount(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "paper_accounts"

    provider: Mapped[str] = mapped_column(String(64), nullable=False)
    label: Mapped[str] = mapped_column(String(128), nullable=False)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="active")

    deployments: Mapped[list["PaperDeployment"]] = relationship(back_populates="account")
