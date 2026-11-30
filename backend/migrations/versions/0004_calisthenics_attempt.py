"""Add isolated calisthenics attempts without changing legacy records."""
from alembic import op
from sqlalchemy import (
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    PrimaryKeyConstraint,
    Text,
    text,
)

revision = "0004_calisthenics_attempt"
down_revision = "0003_arsenal_v3_mode"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "fitness_calisthenics_attempt",
        Column("user_id", Text, ForeignKey("auth_user.id",
               name="fitness_calisthenics_attempt_user_fk", ondelete="CASCADE"), nullable=False),
        Column("id", Text, nullable=False),
        Column("skill_id", Text, nullable=False),
        Column("unit", Text, nullable=False),
        Column("value", Integer, nullable=False),
        Column("created_at", DateTime(timezone=True), nullable=False, server_default=text("now()")),
        PrimaryKeyConstraint("user_id", "id", name="fitness_calisthenics_attempt_pk"),
        CheckConstraint("unit IN ('reps', 'seconds')", name="fitness_calisthenics_attempt_unit_check"),
        CheckConstraint("value BETWEEN 1 AND 300", name="fitness_calisthenics_attempt_value_check"),
    )
    op.create_index("fitness_calisthenics_attempt_record_idx", "fitness_calisthenics_attempt",
                    ["user_id", "skill_id", "unit", "value"])


def downgrade():
    op.execute("LOCK TABLE fitness_calisthenics_attempt IN ACCESS EXCLUSIVE MODE")
    if op.get_bind().execute(text(
        "SELECT EXISTS (SELECT 1 FROM fitness_calisthenics_attempt)"
    )).scalar_one():
        raise RuntimeError("Preserve calisthenics attempts before downgrade")
    op.drop_table("fitness_calisthenics_attempt")
