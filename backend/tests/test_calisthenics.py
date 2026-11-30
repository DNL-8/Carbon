from pathlib import Path

import pytest
from pydantic import ValidationError

from app.calisthenics import RANKS, Skill, skill_catalog, validate_tree
from app.catalog import workout_catalog


def test_calisthenics_tree_covers_ranks_and_units():
    skills = skill_catalog()
    assert len(skills) == 24
    assert {skill.rank for skill in skills} == set(RANKS)
    assert {skill.unit for skill in skills} == {"reps", "seconds"}
    assert {skill.family for skill in skills} == {"push", "pull", "legs", "core", "balance"}
    legacy = {exercise["id"] for workout in workout_catalog() for exercise in workout["exercises"]}
    assert not legacy.intersection(skill.id for skill in skills)
    assert all(skill.target > 0 and skill.tip for skill in skills)
    validate_tree(skills)


@pytest.mark.parametrize("change", [
    {"prerequisites": ("cal-missing",)},
    {"prerequisites": ("cal-pushup-incline",)},
    {"prerequisites": ("cal-planche",)},
])
def test_invalid_prerequisites_rejected(change):
    skills = skill_catalog()
    with pytest.raises(ValueError):
        validate_tree((skills[0].model_copy(update=change), *skills[1:]))


def test_duplicate_skill_rejected():
    skills = skill_catalog()
    with pytest.raises(ValueError):
        validate_tree((*skills, skills[0]))


@pytest.mark.parametrize("value", [True, -1, 0, 301, 1.5])
def test_invalid_target_rejected(value):
    with pytest.raises(ValidationError):
        Skill.model_validate({**skill_catalog()[0].model_dump(), "target": value})


def test_catalog_does_not_declare_automatic_rewards():
    assert all("xp" not in skill.model_dump() for skill in skill_catalog())
    assert Path(__file__).parent.joinpath("../app/data/calisthenics.json").is_file()
