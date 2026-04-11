"""add dataset tables"""

from alembic import op
import sqlalchemy as sa

revision = "0002_add_dataset_tables"
down_revision = "0001_initial_core_tables"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "datasets",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column("provider", sa.String(length=64), nullable=False),
        sa.Column("asset_class", sa.String(length=64), nullable=False),
        sa.Column("version_id", sa.String(length=64), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_datasets_version_id", "datasets", ["version_id"])

    op.create_table(
        "dataset_ingestions",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column("dataset_id", sa.String(length=36), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["dataset_id"], ["datasets.id"], ondelete="CASCADE"),
    )
    op.create_index("ix_dataset_ingestions_dataset_id", "dataset_ingestions", ["dataset_id"])


def downgrade() -> None:
    op.drop_index("ix_dataset_ingestions_dataset_id", table_name="dataset_ingestions")
    op.drop_table("dataset_ingestions")
    op.drop_index("ix_datasets_version_id", table_name="datasets")
    op.drop_table("datasets")
