"""Real PostgreSQL integration; disposable loopback database only."""
import json
import os
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url

from app.arsenal import read_gear, read_totals
from app.arsenal_v3 import effective_bonuses, mutate_v3, read_v3, set_reward_mode, view_v3
from app.equipment import gear_bonus

DRAFT = json.loads((Path(__file__).resolve().parents[2] /
                    "frontend/experiments/avatar-v3/arsenal-v3-catalog.json").read_text())
ITEM = next(x for x in DRAFT["equipment"] if x["origin"] == "new")
LEGACY = next(x for x in DRAFT["equipment"] if x["origin"] == "legacy"
              and x["legacy"]["acquisition"] == "reward")


@pytest.fixture
def database():
    raw = os.environ.get("MURIM_TEST_DATABASE_URL")
    if not raw:
        pytest.skip("isolated PostgreSQL not configured")
    url = make_url(raw)
    assert url.host in {"127.0.0.1", "localhost", "::1"}
    assert url.database == "murim_fastapi_test" and url.get_backend_name() == "postgresql"
    assert not url.query
    engine = create_engine(url.set(drivername="postgresql+psycopg"), hide_parameters=True)
    a, b = uuid4().hex, uuid4().hex
    try:
        with engine.begin() as db:
            for uid, xp, coins in ((a, 50000, 10000), (b, 0, 0)):
                db.execute(text("INSERT INTO auth_user(id,name,email) VALUES (:u,:u,:e)"),
                           {"u": uid, "e": uid+"@example.test"})
                db.execute(text("INSERT INTO fitness_progress(user_id,xp,coins) VALUES (:u,:x,:c)"),
                           {"u": uid, "x": xp, "c": coins})
        yield engine, a, b
    finally:
        with engine.begin() as db:
            for uid in (a,b):
                db.execute(text("DELETE FROM auth_user WHERE id=:u"), {"u": uid})
        engine.dispose()


def test_persistence_purchase_legacy_and_isolation(database):
    engine, a, b = database
    ident, price = ITEM["id"], ITEM["balance"]["priceCoins"]
    with engine.begin() as db:
        old = read_gear(db, a)
        assert len(view_v3(db, a, DRAFT)["items"]) == 276
        with pytest.raises(HTTPException) as error:
            mutate_v3(db, b, "buy", ident, DRAFT)
        assert error.value.status_code == 409
        mutate_v3(db, a, "buy", ident, DRAFT)
        mutate_v3(db, a, "buy", ident, DRAFT)
        assert read_totals(db, a)["coins"] == 10000-price
        assert read_v3(db, a, DRAFT)["equipped"] == read_v3(db, b, DRAFT)["equipped"]
        mutate_v3(db, a, "equip", ident, DRAFT)
        assert read_v3(db, a, DRAFT)["equipped"][ITEM["slot"]] == ident
        assert ident not in read_v3(db, b, DRAFT)["owned"]
        assert read_gear(db, a) == old
        mutate_v3(db, a, "buy", LEGACY["id"], DRAFT)
        assert LEGACY["id"] in read_gear(db, a)["owned"]
        assert read_totals(db, a)["coins"] == 10000-price
    with engine.begin() as db:
        assert ident in read_v3(db, a, DRAFT)["owned"]
        mutate_v3(db, a, "unequip", ident, DRAFT)
        assert read_v3(db, a, DRAFT)["equipped"][ITEM["slot"]] is None


def test_concurrent_purchase_and_rollback(database):
    engine, a, _ = database
    ident, price = ITEM["id"], ITEM["balance"]["priceCoins"]
    barrier = Barrier(2)

    def buy():
        with engine.begin() as db:
            barrier.wait(timeout=10)
            return mutate_v3(db, a, "buy", ident, DRAFT)

    with ThreadPoolExecutor(max_workers=2) as pool:
        futures = [pool.submit(buy) for _ in range(2)]
        assert [f.result(timeout=20) for f in futures] == [{"id": ident}]*2
    other = next(x for x in DRAFT["equipment"] if x["origin"] == "new" and x["id"] != ident)
    with pytest.raises(RuntimeError), engine.begin() as db:
        mutate_v3(db, a, "buy", other["id"], DRAFT)
        raise RuntimeError("force rollback")
    with engine.begin() as db:
        assert read_totals(db, a)["coins"] == 10000-price
        assert read_v3(db, a, DRAFT)["newOwned"] == [ident]
        assert db.execute(text("SELECT count(*) FROM fitness_progress_ledger WHERE user_id=:u"),
                          {"u": a}).scalar_one() == 1


def test_reward_mode_isolation_and_reversible_switch(database):
    engine, a, b = database
    ident = ITEM["id"]
    with engine.begin() as db:
        legacy = gear_bonus(read_gear(db, a)["equipped"])
        mutate_v3(db, a, "buy", ident, DRAFT)
        mutate_v3(db, a, "equip", ident, DRAFT)
        assert effective_bonuses(db, a, enabled=True) == legacy
        assert set_reward_mode(db, a, "v3", DRAFT) == {"mode": "v3"}
        expected = view_v3(db, a, DRAFT)["preview"]["bonuses"]
        assert effective_bonuses(db, a, enabled=True) == expected
        assert effective_bonuses(db, a, enabled=False) == legacy
        assert view_v3(db, b, DRAFT)["rewardMode"] == "legacy"
        assert effective_bonuses(db, b, enabled=True) == gear_bonus(read_gear(db, b)["equipped"])
    with engine.begin() as db:
        assert view_v3(db, a, DRAFT)["rewardMode"] == "v3"
        assert set_reward_mode(db, a, "legacy", DRAFT) == {"mode": "legacy"}
        assert effective_bonuses(db, a, enabled=True) == legacy
        assert ident in read_v3(db, a, DRAFT)["newOwned"]
