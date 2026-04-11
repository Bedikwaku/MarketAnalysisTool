"""add paper tables"""

from alembic import op
import sqlalchemy as sa

revision = "0004_add_paper_tables"
down_revision = "0003_add_validation_runs_table"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "paper_accounts",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column("provider", sa.String(length=64), nullable=False),
        sa.Column("label", sa.String(length=128), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "paper_deployments",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column("account_id", sa.String(length=36), nullable=False),
        sa.Column("strategy_id", sa.String(length=36), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["account_id"], ["paper_accounts.id"], ondelete="CASCADE"),
    )
    op.create_index("ix_paper_deployments_account_id", "paper_deployments", ["account_id"])
    op.create_index("ix_paper_deployments_strategy_id", "paper_deployments", ["strategy_id"])


def downgrade() -> None:
    op.drop_index("ix_paper_deployments_strategy_id", table_name="paper_deployments")
    op.drop_index("ix_paper_deployments_account_id", table_name="paper_deployments")
    op.drop_table("paper_deployments")
    op.drop_table("paper_accounts")
