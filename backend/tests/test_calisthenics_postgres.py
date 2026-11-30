"""Test actual migrated schema on the disposable local PostgreSQL database."""
import os
from uuid import uuid4

import pytest
from fastapi import HTTPException
from pydantic import ValidationError
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url

from app.calisthenics_records import AttemptInput, read_skill_records, record_attempt
from app.calisthenics_rewards import claim_milestone


@pytest.mark.parametrize("value", [True, 0, 301, 1.5])
def test_attempt_rejects_invalid_value(value):
    with pytest.raises(ValidationError):
        AttemptInput(id=uuid4(), skillId="cal-plank", unit="seconds", value=value)


def test_attempts_postgres_idempotence_and_owner_isolation():
    raw = os.environ.get("MURIM_TEST_DATABASE_URL")
    if not raw:
        pytest.skip("isolated PostgreSQL not configured")
    url = make_url(raw)
    if (url.host not in {"127.0.0.1", "localhost", "::1"}
            or url.database != "murim_fastapi_test"
            or url.get_backend_name() != "postgresql" or url.query):
        pytest.fail("test DB must be a local disposable murim_fastapi_test database")
    engine = create_engine(url.set(drivername="postgresql+psycopg"), hide_parameters=True)
    a, b = uuid4().hex, uuid4().hex
    try:
        with engine.connect() as db:
            for owner in (a, b):
                db.execute(text("INSERT INTO auth_user(id,name,email) VALUES (:id,'Fixture',:email)"),
                           {"id": owner, "email": owner + "@example.test"})
            body = AttemptInput(id=uuid4(), skillId="cal-plank", unit="seconds", value=20)
            first = record_attempt(db, a, body)
            assert record_attempt(db, a, body) == first
            assert read_skill_records(db, a) == [
                {"skillId": "cal-plank", "unit": "seconds", "bestValue": 20, "attempts": 1}
            ]
            with pytest.raises(HTTPException) as conflict:
                record_attempt(db, a, body.model_copy(update={"value": 21}))
            assert conflict.value.status_code == 409
            with pytest.raises(HTTPException) as invalid:
                record_attempt(db, a, body.model_copy(update={"unit": "reps"}))
            assert invalid.value.status_code == 400
            assert read_skill_records(db, b) == []
            record_attempt(db, b, body)
            record_attempt(db, a, body.model_copy(update={"id": uuid4(), "value": 30}))
            record_attempt(db, a, body.model_copy(update={"id": uuid4(), "value": 10}))
            assert read_skill_records(db, a) == [
                {"skillId": "cal-plank", "unit": "seconds", "bestValue": 30, "attempts": 3}
            ]
            assert read_skill_records(db, b)[0]["bestValue"] == 20
            assert db.execute(text("SELECT count(*) FROM fitness_progress WHERE user_id IN (:a,:b)"),
                              {"a": a, "b": b}).scalar_one() == 0
            with pytest.raises(HTTPException) as blocked:
                claim_milestone(db, a, "cal-plank")
            assert blocked.value.status_code == 409
            record_attempt(db, a, AttemptInput(
                id=uuid4(), skillId="cal-plank-knees", unit="seconds", value=10,
            ))
            assert claim_milestone(db, a, "cal-plank") == {"claimed": True, "earnedXp": 15}
            assert claim_milestone(db, a, "cal-plank") == {"claimed": True, "earnedXp": 0}
            record_attempt(db, a, body.model_copy(update={"id": uuid4(), "value": 60}))
            assert claim_milestone(db, a, "cal-plank")["earnedXp"] == 0
            with pytest.raises(HTTPException) as other:
                claim_milestone(db, b, "cal-plank")
            assert other.value.status_code == 409
            assert db.execute(text("SELECT xp FROM fitness_progress WHERE user_id = :uid"),
                              {"uid": a}).scalar_one() == 15
            assert db.execute(text("SELECT coins FROM fitness_progress WHERE user_id = :uid"),
                              {"uid": a}).scalar_one() == 0
            assert db.execute(text("SELECT count(*) FROM fitness_progress_ledger WHERE user_id = :uid"),
                              {"uid": a}).scalar_one() == 1
            assert db.execute(text("SELECT count(*) FROM fitness_quest_claim WHERE user_id = :uid"),
                              {"uid": a}).scalar_one() == 1
            db.rollback()
    finally:
        engine.dispose()
