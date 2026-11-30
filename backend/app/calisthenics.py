"""Static calisthenics skill tree; no automatic unlocks or rewards."""
import json
from functools import lru_cache
from pathlib import Path
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

RANKS = ("F", "E", "D", "C", "B", "A", "S")
DATA = Path(__file__).parent / "data" / "calisthenics.json"
SkillId = Annotated[str, Field(pattern=r"^cal-[a-z0-9-]+$", max_length=80)]


class Skill(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)
    id: SkillId
    name: Annotated[str, Field(min_length=1, max_length=120)]
    rank: Literal["F", "E", "D", "C", "B", "A", "S"]
    family: Literal["push", "pull", "legs", "core", "balance"]
    unit: Literal["reps", "seconds"]
    target: Annotated[int, Field(strict=True, ge=1, le=300)]
    prerequisites: tuple[SkillId, ...]
    tip: Annotated[str, Field(min_length=1, max_length=300)]


def validate_tree(skills: tuple[Skill, ...]) -> None:
    by_id = {skill.id: skill for skill in skills}
    if len(by_id) != len(skills):
        raise ValueError("Duplicate calisthenics skill ID")
    if {skill.rank for skill in skills} != set(RANKS):
        raise ValueError("Calisthenics tree must cover F to S")
    for skill in skills:
        if len(set(skill.prerequisites)) != len(skill.prerequisites):
            raise ValueError("Duplicate prerequisite")
        for prerequisite in skill.prerequisites:
            # Strictly increasing ranks guarantee an acyclic graph.
            if prerequisite not in by_id or RANKS.index(by_id[prerequisite].rank) >= RANKS.index(skill.rank):
                raise ValueError("Invalid prerequisite")


@lru_cache
def skill_catalog() -> tuple[Skill, ...]:
    skills = tuple(Skill.model_validate(item) for item in json.loads(DATA.read_text(encoding="utf-8")))
    validate_tree(skills)
    return skills
