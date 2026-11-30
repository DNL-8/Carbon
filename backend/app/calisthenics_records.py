"""Account-scoped calisthenics persistence; no implicit XP or coins."""
from typing import Annotated, Literal
from uuid import UUID

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import text
from sqlalchemy.engine import Connection

from .calisthenics import SkillId, skill_catalog
from .dates import js_iso_timestamp


class AttemptInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: UUID
    skillId: SkillId
    unit: Literal["reps", "seconds"]
    value: Annotated[int, Field(strict=True, ge=1, le=300)]


def record_attempt(db: Connection, user: str, body: AttemptInput) -> dict:
    skill = next((item for item in skill_catalog() if item.id == body.skillId), None)
    if skill is None or skill.unit != body.unit:
        raise HTTPException(400, "Habilidade ou unidade invalida")
    params = {
        "uid": user, "id": str(body.id), "skill": body.skillId,
        "unit": body.unit, "value": body.value,
    }
    row = db.execute(text("""
        INSERT INTO fitness_calisthenics_attempt (user_id, id, skill_id, unit, value)
        VALUES (:uid, :id, :skill, :unit, :value)
        ON CONFLICT (user_id, id) DO NOTHING
        RETURNING id, skill_id AS "skillId", unit, value, created_at AS "createdAt"
    """), params).mappings().first()
    if row is None:
        row = db.execute(text("""
            SELECT id, skill_id AS "skillId", unit, value, created_at AS "createdAt"
            FROM fitness_calisthenics_attempt WHERE user_id = :uid AND id = :id
        """), params).mappings().one()
        if (row["skillId"], row["unit"], row["value"]) != (body.skillId, body.unit, body.value):
            raise HTTPException(409, "Tentativa ja registrada com outros dados")
    return {**dict(row), "createdAt": js_iso_timestamp(row["createdAt"])}


def read_skill_records(db: Connection, user: str) -> list[dict]:
    rows = db.execute(text("""
        SELECT skill_id AS "skillId", unit, max(value) AS "bestValue", count(*) AS attempts
        FROM fitness_calisthenics_attempt WHERE user_id = :uid
        GROUP BY skill_id, unit ORDER BY skill_id, unit
    """), {"uid": user}).mappings().all()
    return [dict(row) for row in rows]
