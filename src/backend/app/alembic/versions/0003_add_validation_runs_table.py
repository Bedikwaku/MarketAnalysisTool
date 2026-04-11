"""add validation runs table"""

from alembic import op
import sqlalchemy as sa

revision = "0003_add_validation_runs_table"
down_revision = "0002_add_dataset_tables"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "validation_runs",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column("strategy_id", sa.String(length=36), nullable=False),
        sa.Column("validation_type", sa.String(length=32), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("request_summary", sa.JSON(), nullable=False),
        sa.Column("result", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_validation_runs_strategy_id", "validation_runs", ["strategy_id"])
    op.create_index("ix_validation_runs_validation_type", "validation_runs", ["validation_type"])


def downgrade() -> None:
    op.drop_index("ix_validation_runs_validation_type", table_name="validation_runs")
    op.drop_index("ix_validation_runs_strategy_id", table_name="validation_runs")
    op.drop_table("validation_runs")
