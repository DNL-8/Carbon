"""One-time, account-scoped RPG rewards for self-reported calisthenics milestones."""
from fastapi import HTTPException
from sqlalchemy import text
from sqlalchemy.engine import Connection

from .arsenal import read_totals
from .calisthenics import Skill, skill_catalog
from .calisthenics_records import read_skill_records

# Small fixed rewards, independent of repeated attempts or reported excess volume.
XP_BY_RANK = {"F": 10, "E": 15, "D": 20, "C": 25, "B": 30, "A": 35, "S": 40}
CLAIM_PERIOD = "calisthenics:lifetime"


def milestone_states(skills: tuple[Skill, ...], records: list[dict], claimed: set[str]) -> list[dict]:
    best = {(row["skillId"], row["unit"]): row["bestValue"] for row in records}
    reached = {
        skill.id for skill in skills if best.get((skill.id, skill.unit), 0) >= skill.target
    }
    # Require the complete prerequisite chain, not just the immediate reported target.
    eligible: set[str] = set()
    for rank in XP_BY_RANK:
        for skill in skills:
            if (skill.rank == rank and skill.id in reached
                    and all(ident in eligible for ident in skill.prerequisites)):
                eligible.add(skill.id)
    return [
        {"skillId": skill.id, "xpReward": XP_BY_RANK[skill.rank],
         "eligible": skill.id in eligible, "claimed": skill.id in claimed}
        for skill in skills
    ]


def read_milestones(db: Connection, user: str) -> list[dict]:
    claims = set(db.execute(text("""
        SELECT quest_id FROM fitness_quest_claim WHERE user_id = :uid AND day = :period
    """), {"uid": user, "period": CLAIM_PERIOD}).scalars())
    return milestone_states(skill_catalog(), read_skill_records(db, user), claims)


def claim_milestone(db: Connection, user: str, skill_id: str) -> dict:
    skill = next((item for item in skill_catalog() if item.id == skill_id), None)
    if skill is None:
        raise HTTPException(404, "Habilidade indisponivel")
    balance = read_totals(db, user, lock=True)
    state = next(row for row in read_milestones(db, user) if row["skillId"] == skill_id)
    if state["claimed"]:
        return {"claimed": True, "earnedXp": 0}
    if not state["eligible"]:
        raise HTTPException(409, "Meta ou pre-requisitos pendentes")
    xp = state["xpReward"]
    params = {"uid": user, "period": CLAIM_PERIOD, "id": skill_id, "xp": xp,
              "total": balance["xp"] + xp, "coins": balance["coins"],
              "title": "Calistenia: " + skill.name}
    db.execute(text("""
        INSERT INTO fitness_quest_claim (user_id, day, quest_id, xp, coins)
        VALUES (:uid, :period, :id, :xp, 0)
    """), params)
    db.execute(text("""
        UPDATE fitness_progress SET xp = :total WHERE user_id = :uid
    """), params)
    db.execute(text("""
        INSERT INTO fitness_progress_ledger
        (user_id, kind, title, xp_delta, coin_delta, total_xp, gold_coins)
        VALUES (:uid, 'calisthenics_milestone', :title, :xp, 0, :total, :coins)
    """), params)
    return {"claimed": True, "earnedXp": xp}
