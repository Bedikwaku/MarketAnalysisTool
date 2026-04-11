"""add run replay metadata"""

from alembic import op
import sqlalchemy as sa

revision = "0005_add_run_replay_metadata"
down_revision = "0004_add_paper_tables"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "backtest_runs",
        sa.Column("dataset_version", sa.String(length=64), nullable=False, server_default="unknown"),
    )
    op.add_column(
        "backtest_runs",
        sa.Column("config_hash", sa.String(length=64), nullable=False, server_default=""),
    )
    op.add_column(
        "backtest_runs",
        sa.Column("seed", sa.Integer(), nullable=False, server_default="0"),
    )


def downgrade() -> None:
    op.drop_column("backtest_runs", "seed")
    op.drop_column("backtest_runs", "config_hash")
    op.drop_column("backtest_runs", "dataset_version")
