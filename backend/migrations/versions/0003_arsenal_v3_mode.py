"""Opt-in V3 rewards, reversible without deleting inventories."""
from alembic import op
from sqlalchemy import Column, Text, text

revision = "0003_arsenal_v3_mode"
down_revision = "0002_arsenal_v3"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("fitness_arsenal_v3",
                  Column("reward_mode", Text, nullable=False, server_default=text("'legacy'")))
    op.create_check_constraint("fitness_arsenal_v3_reward_mode_check", "fitness_arsenal_v3",
                               "reward_mode IN ('legacy', 'v3')")


def downgrade():
    op.execute("LOCK TABLE fitness_arsenal_v3 IN ACCESS EXCLUSIVE MODE")
    if op.get_bind().execute(text(
        "SELECT EXISTS (SELECT 1 FROM fitness_arsenal_v3 WHERE reward_mode='v3')"
    )).scalar_one():
        raise RuntimeError("Return active V3 accounts to legacy mode before downgrade")
    op.drop_constraint("fitness_arsenal_v3_reward_mode_check", "fitness_arsenal_v3", type_="check")
    op.drop_column("fitness_arsenal_v3", "reward_mode")
