"""Create and verify synthetic load-test accounts; never connect to production."""
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlsplit

from fastapi import Response
from sqlalchemy import text

from app.config import get_settings
from app.db import engine
from app.equipment_v3 import load_catalog_v3
from app.python_auth import cookie_name, issue

ORIGIN = "http://127.0.0.1:38212"
COINS = 10000


def main():
    raw = os.environ["DATABASE_URL"]
    url = urlsplit(raw)
    if (
        url.scheme != "postgresql"
        or url.hostname != "127.0.0.1"
        or url.path != "/murim_fastapi_test"
        or url.query
        or url.fragment
        or raw != os.environ.get("MURIM_TEST_DATABASE_URL")
        or get_settings().app_origin != ORIGIN
        or os.environ.get("CI") != "true"
    ):
        raise RuntimeError("Disposable CI PostgreSQL required")
    count = int(os.environ["LOAD_USERS"])
    if count not in (10, 20):
        raise ValueError("Only 10 or 20 synthetic users")
    settings = get_settings()
    if not settings.google_open_signup or not settings.enable_arsenal_v3:
        raise RuntimeError("Synthetic configuration required")
    item = next(x for x in load_catalog_v3()["equipment"] if x["origin"] == "new")
    path = Path(os.environ["LOAD_FIXTURE"])
    if sys.argv[1:] == ["seed"]:
        # Provision synthetic identities directly in the guarded disposable database.
        # The public Google signup path must retain its ten-user capacity limit.
        # issue() still creates real hashed sessions for these prelinked identities.
        with engine().begin() as conn:
            if conn.execute(text("SELECT count(*) FROM auth_user")).scalar_one():
                raise RuntimeError("Load fixture requires an empty auth_user table")
            for i in range(count + 1):
                name = f"load-fixture-{i}"
                uid = f"synthetic-load-user-{i}"
                conn.execute(text("""
                    INSERT INTO auth_user(id,name,email,email_verified)
                    VALUES (:uid,:name,:email,true)
                """), {"uid": uid, "name": name, "email": name + "@example.test"})
                conn.execute(text("""
                    INSERT INTO auth_account(id,user_id,provider_id,account_id)
                    VALUES (:id,:uid,'google',:sub)
                """), {"id": f"synthetic-load-account-{i}", "uid": uid, "sub": name})
        users = []
        for i in range(count + 1):
            name = f"load-fixture-{i}"
            response = Response()
            user = issue(
                {"sub": name, "email": name + "@example.test", "name": name},
                settings, response,
            )
            uid = user["id"]
            with engine().begin() as conn:
                conn.execute(
                    text("INSERT INTO fitness_progress(user_id,xp,coins) VALUES (:u,50000,:c)"),
                    {"u": uid, "c": COINS},
                )
                conn.execute(
                    text("INSERT INTO fitness_hero_profile(user_id,data) "
                         "VALUES (:u,CAST(:data AS jsonb))"),
                    {"u": uid, "data": json.dumps({
                        "name": name, "heroClass": "Guerreiro", "objective": "Ambos",
                        "experience": "Iniciante", "avatar": "⚔️",
                    })},
                )
            cookie = response.headers["set-cookie"].split(";", 1)[0]
            assert cookie.startswith(cookie_name(ORIGIN) + "=m1.")
            users.append({"id": uid, "name": name, "cookie": cookie})
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "w") as handle:
            json.dump({"users": users, "item": item["id"]}, handle)
    elif sys.argv[1:] == ["verify"]:
        fixture = json.loads(path.read_text())
        assert fixture["item"] == item["id"] and len(fixture["users"]) == count + 1
        with engine().connect() as conn:
            for i, user in enumerate(fixture["users"]):
                params = {"u": user["id"]}
                coins = conn.execute(text(
                    "SELECT coins FROM fitness_progress WHERE user_id=:u"
                ), params).scalar_one()
                owned = conn.execute(text(
                    "SELECT owned FROM fitness_arsenal_v3 WHERE user_id=:u"
                ), params).scalar_one_or_none() or []
                purchases = conn.execute(text(
                    "SELECT count(*) FROM fitness_progress_ledger "
                    "WHERE user_id=:u AND kind='armory_purchase'"
                ), params).scalar_one()
                if i == count:
                    assert coins == COINS and not owned and purchases == 0
                else:
                    assert coins == COINS - item["balance"]["priceCoins"]
                    assert owned == [item["id"]] and purchases == 1
        print(f"Verified {count} owners: one debit each; observer unchanged.")
    else:
        raise ValueError("Expected seed or verify")


if __name__ == "__main__":
    main()
