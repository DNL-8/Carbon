"""Add isolated V3 inventory; never overwrite V2 entitlements."""
from alembic import op
from sqlalchemy import Column, ForeignKey, Text, text
from sqlalchemy.dialects.postgresql import JSONB

revision = "0002_arsenal_v3"
down_revision = "0001_drizzle_baseline"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "fitness_arsenal_v3",
        Column("user_id", Text, ForeignKey("auth_user.id",
               name="fitness_arsenal_v3_user_id_auth_user_id_fk", ondelete="CASCADE"),
               primary_key=True),
        Column("owned", JSONB, nullable=False, server_default=text("'[]'::jsonb")),
        Column("equipped", JSONB, nullable=False),
    )


def downgrade():
    # Never erase a purchased item or saved build through a rollback.
    op.execute("LOCK TABLE fitness_arsenal_v3 IN ACCESS EXCLUSIVE MODE")
    if op.get_bind().execute(text("SELECT EXISTS (SELECT 1 FROM fitness_arsenal_v3)")).scalar_one():
        raise RuntimeError("V3 inventory is not empty; preserve it before downgrade")
    op.drop_table("fitness_arsenal_v3")
