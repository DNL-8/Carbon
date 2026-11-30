"""Verify authentication, owner scoping and write transaction boundaries."""
from unittest.mock import MagicMock
from uuid import uuid4

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from app import calisthenics_routes
from app.auth import current_user
from app.config import Settings, get_settings
from app.db import get_db
from app.main import app

ORIGIN = "http://127.0.0.1:38200"
PATH = "/api/calistenia"
BODY = {"id": str(uuid4()), "skillId": "cal-plank", "unit": "seconds", "value": 20}


@pytest.fixture
def client():
    app.dependency_overrides[get_settings] = lambda: Settings(
        enable_writes=True, app_origin=ORIGIN, _env_file=None
    )
    app.dependency_overrides[current_user] = lambda: {"id": "owner", "emailVerified": True}
    app.dependency_overrides[get_db] = MagicMock
    try:
        with TestClient(app) as c:
            yield c
    finally:
        app.dependency_overrides.clear()


@pytest.mark.parametrize("identity,status", [(None, 401), ({"id": "u", "emailVerified": False}, 403)])
def test_requires_authentication(client, identity, status):
    app.dependency_overrides[current_user] = lambda: identity
    app.dependency_overrides[get_db] = lambda: pytest.fail("unauthorized DB access")
    assert client.get(PATH).status_code == status
    assert client.post(PATH + "/tentativas", json=BODY, headers={"Origin": ORIGIN}).status_code == status


def test_catalog_and_records_are_owner_scoped(client, monkeypatch):
    db = MagicMock()
    app.dependency_overrides[get_db] = lambda: db
    records = [{"skillId": "cal-plank", "unit": "seconds", "bestValue": 20, "attempts": 1}]
    read = MagicMock(return_value=records)
    monkeypatch.setattr(calisthenics_routes, "read_skill_records", read)
    response = client.get(PATH + "?user_id=other")
    assert response.status_code == 200
    assert len(response.json()["skills"]) == 24
    assert response.json()["records"] == records
    assert response.headers["cache-control"] == "private, no-store"
    read.assert_called_once_with(db, "owner")


def test_origin_and_account_switch_rejected(client):
    app.dependency_overrides[get_db] = lambda: pytest.fail("unauthorized DB access")
    assert client.post(PATH + "/tentativas", json=BODY).status_code == 403
    assert client.post(PATH + "/tentativas", json=BODY, headers={
        "Origin": ORIGIN, "X-Murim-Owner": "other",
    }).status_code == 409


def test_writes_disabled(client):
    app.dependency_overrides[get_settings] = lambda: Settings(app_origin=ORIGIN, _env_file=None)
    app.dependency_overrides[get_db] = lambda: pytest.fail("disabled DB access")
    assert client.post(PATH + "/tentativas", json=BODY, headers={"Origin": ORIGIN}).status_code == 503


def test_mutation_contract_and_transaction(client, monkeypatch):
    db = MagicMock()
    app.dependency_overrides[get_db] = lambda: db
    result = {**BODY, "createdAt": "2026-11-30T12:00:00.000Z"}
    save = MagicMock(return_value=result)
    monkeypatch.setattr(calisthenics_routes, "record_attempt", save)
    headers = {"Origin": ORIGIN, "X-Murim-Owner": "owner"}
    assert client.post(PATH + "/tentativas", json={**BODY, "xp": 9999}, headers=headers).status_code == 400
    save.assert_not_called()
    response = client.post(PATH + "/tentativas?user_id=other", json=BODY, headers=headers)
    assert response.status_code == 200
    assert response.json() == result
    save.assert_called_once_with(db, "owner", calisthenics_routes.AttemptInput.model_validate(BODY))
    db.commit.assert_called_once()
    db.commit.reset_mock()
    save.side_effect = HTTPException(409, "Tentativa ja registrada com outros dados")
    assert client.post(PATH + "/tentativas", json=BODY, headers=headers).status_code == 409
    db.commit.assert_not_called()


@pytest.mark.parametrize("identity,status", [(None, 401), ({"id": "u", "emailVerified": False}, 403)])
def test_milestones_require_authentication(client, identity, status):
    app.dependency_overrides[current_user] = lambda: identity
    app.dependency_overrides[get_db] = lambda: pytest.fail("unauthorized DB access")
    assert client.get(PATH + "/recompensas").status_code == status
    assert client.post(PATH + "/recompensas", json={"skillId": "cal-plank"},
                       headers={"Origin": ORIGIN}).status_code == status


def test_milestones_are_owner_scoped(client, monkeypatch):
    db = MagicMock()
    app.dependency_overrides[get_db] = lambda: db
    milestones = [{"skillId": "cal-plank", "xpReward": 15, "eligible": True, "claimed": False}]
    read = MagicMock(return_value=milestones)
    monkeypatch.setattr(calisthenics_routes, "read_milestones", read)
    response = client.get(PATH + "/recompensas?user_id=other")
    assert response.status_code == 200
    assert response.json() == milestones
    assert response.headers["cache-control"] == "private, no-store"
    read.assert_called_once_with(db, "owner")


def test_milestone_claim_requires_origin_and_owner(client):
    app.dependency_overrides[get_db] = lambda: pytest.fail("unauthorized DB access")
    body = {"skillId": "cal-plank"}
    assert client.post(PATH + "/recompensas", json=body).status_code == 403
    assert client.post(PATH + "/recompensas", json=body, headers={
        "Origin": ORIGIN, "X-Murim-Owner": "other",
    }).status_code == 409


def test_milestone_claim_transaction(client, monkeypatch):
    db = MagicMock()
    app.dependency_overrides[get_db] = lambda: db
    claim = MagicMock(return_value={"claimed": True, "earnedXp": 15})
    monkeypatch.setattr(calisthenics_routes, "claim_milestone", claim)
    path = PATH + "/recompensas"
    body = {"skillId": "cal-plank"}
    headers = {"Origin": ORIGIN, "X-Murim-Owner": "owner"}
    assert client.post(path, json={**body, "xp": 999}, headers=headers).status_code == 400
    claim.assert_not_called()
    response = client.post(path + "?user_id=other", json=body, headers=headers)
    assert response.status_code == 200
    assert response.json() == {"claimed": True, "earnedXp": 15}
    claim.assert_called_once_with(db, "owner", "cal-plank")
    db.commit.assert_called_once()
    db.commit.reset_mock()
    claim.side_effect = HTTPException(409, "Meta ou pre-requisitos pendentes")
    assert client.post(path, json=body, headers=headers).status_code == 409
    db.commit.assert_not_called()


def test_milestone_claim_respects_write_flag(client):
    app.dependency_overrides[get_settings] = lambda: Settings(app_origin=ORIGIN, _env_file=None)
    app.dependency_overrides[get_db] = lambda: pytest.fail("disabled DB access")
    assert client.post(PATH + "/recompensas", json={"skillId": "cal-plank"},
                       headers={"Origin": ORIGIN}).status_code == 503
