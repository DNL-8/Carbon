"""Authenticated calisthenics catalog and attempt API."""
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.engine import Connection

from .auth import require_user
from .calisthenics import Skill, SkillId, skill_catalog
from .calisthenics_records import AttemptInput, read_skill_records, record_attempt
from .calisthenics_rewards import claim_milestone, read_milestones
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


class Milestone(BaseModel):
    skillId: SkillId
    xpReward: Annotated[int, Field(ge=10, le=40)]
    eligible: bool
    claimed: bool


class MilestoneClaim(BaseModel):
    model_config = ConfigDict(extra="forbid")
    skillId: SkillId


class MilestoneClaimResult(BaseModel):
    claimed: Literal[True]
    earnedXp: Annotated[int, Field(ge=0, le=40)]


@router.get("/recompensas", response_model=list[Milestone])
def get_milestones(
    user: Annotated[str, Depends(require_user)],
    db: Annotated[Connection, Depends(get_db)],
):
    return read_milestones(db, user)


@router.post("/recompensas", response_model=MilestoneClaimResult)
def post_milestone(
    body: MilestoneClaim,
    user: Annotated[str, Depends(require_write_user)],
    db: Annotated[Connection, Depends(get_db)],
):
    result = claim_milestone(db, user, body.skillId)
    db.commit()
    return result
