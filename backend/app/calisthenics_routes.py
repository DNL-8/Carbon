"""Authenticated calisthenics catalog and attempt API."""
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.engine import Connection

from .auth import require_user
from .calisthenics import Skill, SkillId, skill_catalog
from .calisthenics_records import AttemptInput, read_skill_records, record_attempt
from .db import get_db
from .write_access import require_write_user

router = APIRouter(prefix="/api/calistenia")


class SkillRecord(BaseModel):
    skillId: SkillId
    unit: Literal["reps", "seconds"]
    bestValue: Annotated[int, Field(ge=1, le=300)]
    attempts: Annotated[int, Field(ge=1)]


class CalisthenicsView(BaseModel):
    skills: tuple[Skill, ...]
    records: list[SkillRecord]


class AttemptResult(AttemptInput):
    id: UUID
    createdAt: str


@router.get("", response_model=CalisthenicsView)
def get_calisthenics(
    user: Annotated[str, Depends(require_user)],
    db: Annotated[Connection, Depends(get_db)],
):
    return {"skills": skill_catalog(), "records": read_skill_records(db, user)}


@router.post("/tentativas", response_model=AttemptResult)
def post_attempt(
    body: AttemptInput,
    user: Annotated[str, Depends(require_write_user)],
    db: Annotated[Connection, Depends(get_db)],
):
    result = record_attempt(db, user, body)
    db.commit()
    return result
