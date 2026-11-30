from app.calisthenics import skill_catalog
from app.calisthenics_rewards import XP_BY_RANK, milestone_states


def test_reward_requires_full_prerequisite_chain():
    skills = skill_catalog()
    records = [{"skillId": "cal-plank", "unit": "seconds", "bestValue": 20}]
    def state():
        return next(row for row in milestone_states(skills, records, set()) if row["skillId"] == "cal-plank")
    assert not state()["eligible"]
    records.append({"skillId": "cal-plank-knees", "unit": "reps", "bestValue": 300})
    assert not state()["eligible"]
    records.append({"skillId": "cal-plank-knees", "unit": "seconds", "bestValue": 10})
    assert state() == {"skillId": "cal-plank", "xpReward": 15, "eligible": True, "claimed": False}


def test_rewards_are_bounded_and_claimed_state_is_preserved():
    skills = skill_catalog()
    records = [{"skillId": skill.id, "unit": skill.unit, "bestValue": 300} for skill in skills]
    states = milestone_states(skills, records, {"cal-plank"})
    assert all(row["eligible"] for row in states)
    assert sum(row["xpReward"] for row in states) == sum(XP_BY_RANK[skill.rank] for skill in skills)
    assert sum(row["claimed"] for row in states) == 1
