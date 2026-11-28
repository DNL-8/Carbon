"""V3 route authentication, opt-in, origin and owner-scoped transaction tests."""
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

from app import arsenal_v3_routes
from app.auth import current_user
from app.config import Settings, get_settings
from app.db import get_db
from app.main import app

ORIGIN = "http://127.0.0.1:38200"
PATH = "/api/arsenal/v3"


@pytest.fixture
def client():
    app.dependency_overrides[get_settings] = lambda: Settings(
        enable_arsenal_v3=True, enable_writes=True, app_origin=ORIGIN, _env_file=None
    )
    app.dependency_overrides[current_user] = lambda: {"id": "owner", "emailVerified": True}
    app.dependency_overrides[get_db] = MagicMock
    try:
        with TestClient(app) as c:
            yield c
    finally:
        app.dependency_overrides.clear()


def test_disabled_by_default(client):
    app.dependency_overrides[get_settings] = lambda: Settings(_env_file=None)
    app.dependency_overrides[get_db] = lambda: pytest.fail("disabled DB access")
    assert client.get(PATH).status_code == 404


@pytest.mark.parametrize("identity,status", [(None,401), ({"id":"u","emailVerified":False},403)])
def test_auth_required(client, identity, status):
    app.dependency_overrides[current_user] = lambda: identity
    app.dependency_overrides[get_db] = lambda: pytest.fail("unauthorized DB access")
    assert client.get(PATH).status_code == status
    assert client.post(PATH, json={"id":"item","action":"buy"}).status_code == status


def test_origin_and_owner_checks(client):
    app.dependency_overrides[get_db] = lambda: pytest.fail("unauthorized DB access")
    body = {"id":"item","action":"buy"}
    assert client.post(PATH, json=body).status_code == 403
    assert client.post(PATH, json=body, headers={"Origin":ORIGIN,"X-Murim-Owner":"other"}).status_code == 409


def test_server_catalog_and_mutation(client, monkeypatch):
    draft = arsenal_v3_routes.load_catalog_v3()
    assert len(draft["equipment"]) == 250
    assert len(draft["cosmetics"]) == 26
    db = MagicMock()
    app.dependency_overrides[get_db] = lambda: db
    mutate = MagicMock(return_value={"id":"item"})
    monkeypatch.setattr(arsenal_v3_routes, "mutate_v3", mutate)
    headers = {"Origin":ORIGIN,"X-Murim-Owner":"owner"}
    assert client.post(PATH,json={"id":"item","action":"buy","priceCoins":0},headers=headers).status_code == 400
    mutate.assert_not_called()
    response = client.post(PATH+"?user_id=other",json={"id":"item","action":"buy"},headers=headers)
    assert response.status_code == 200
    mutate.assert_called_once_with(db,"owner","buy","item",draft)
    db.commit.assert_called_once()
    assert response.headers["cache-control"] == "private, no-store"


def test_reward_mode_owner_and_validation(client, monkeypatch):
    db = MagicMock()
    app.dependency_overrides[get_db] = lambda: db
    change = MagicMock(return_value={"mode": "v3"})
    monkeypatch.setattr(arsenal_v3_routes, "set_reward_mode", change)
    headers = {"Origin": ORIGIN, "X-Murim-Owner": "owner"}
    assert client.post(PATH+"/mode", json={"mode":"v3"}).status_code == 403
    assert client.post(PATH+"/mode", json={"mode":"invalid"}, headers=headers).status_code == 400
    assert client.post(PATH+"/mode", json={"mode":"v3","owner":"other"}, headers=headers).status_code == 400
    change.assert_not_called()
    response = client.post(PATH+"/mode?user_id=other", json={"mode":"v3"}, headers=headers)
    assert response.status_code == 200 and response.json() == {"mode":"v3"}
    change.assert_called_once_with(db, "owner", "v3", arsenal_v3_routes.load_catalog_v3())
    db.commit.assert_called_once()
