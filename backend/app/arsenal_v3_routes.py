"""Opt-in versioned armory API. V2 remains available and unchanged."""
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.engine import Connection

from .arsenal_v3 import mutate_v3, set_reward_mode, view_v3
from .auth import require_user
from .config import Settings, get_settings
from .db import get_db
from .equipment_v3 import load_catalog_v3
from .profile import js_length
from .write_access import require_write_user

router = APIRouter()
SlotV3 = Literal["elmo", "peitoral", "calca", "botas", "arma", "cosmetico_capa"]


def require_v3_enabled(settings: Annotated[Settings, Depends(get_settings)]) -> None:
    if not settings.enable_arsenal_v3:
        raise HTTPException(404, "Arsenal V3 indisponivel")


class ArmoryV3Action(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: Annotated[str, Field(min_length=1, max_length=120)]
    action: Literal["buy", "equip", "unequip"]


class ArmoryV3Item(BaseModel):
    id: str
    name: str
    slot: SlotV3
    track: Literal["murim", "cacador", "universal"]
    rarity: Literal["comum", "incomum", "raro", "epico", "lendario", "mitico", "divino"]
    familyId: str | None
    setId: str
    priceCoins: int
    acquisition: Literal["starter", "reward", "purchase"]
    requirement: dict[str, int | str]
    powerBonusLabel: str
    owned: bool
    equipped: bool
    unlocked: bool


class ArmoryV3SetPreview(BaseModel):
    id: str
    equippedCount: int
    threshold: Literal[2, 4]


class ArmoryV3Preview(BaseModel):
    bonuses: dict[str, int]
    activeSets: list[ArmoryV3SetPreview]
    cosmeticCape: str | None


class ArmoryV3Response(BaseModel):
    version: Literal[3]
    rewardMode: Literal["legacy", "v3"]
    coins: int
    items: list[ArmoryV3Item]
    equipped: dict[SlotV3, str | None]
    preview: ArmoryV3Preview


class ArmoryV3Result(BaseModel):
    id: str


@router.get("/api/arsenal/v3", response_model=ArmoryV3Response)
def get_arsenal_v3(
    user: Annotated[str, Depends(require_user)],
    _enabled: Annotated[None, Depends(require_v3_enabled)],
    db: Annotated[Connection, Depends(get_db)],
):
    return view_v3(db, user, load_catalog_v3())


@router.post("/api/arsenal/v3", response_model=ArmoryV3Result)
def post_arsenal_v3(
    body: ArmoryV3Action,
    user: Annotated[str, Depends(require_write_user)],
    _enabled: Annotated[None, Depends(require_v3_enabled)],
    db: Annotated[Connection, Depends(get_db)],
):
    if js_length(body.id) > 120:
        raise HTTPException(400, "Dados invalidos")
    result = mutate_v3(db, user, body.action, body.id, load_catalog_v3())
    db.commit()
    return result


class ArmoryV3Mode(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mode: Literal["legacy", "v3"]


@router.post("/api/arsenal/v3/mode", response_model=ArmoryV3Mode)
def post_arsenal_v3_mode(
    body: ArmoryV3Mode,
    user: Annotated[str, Depends(require_write_user)],
    _enabled: Annotated[None, Depends(require_v3_enabled)],
    db: Annotated[Connection, Depends(get_db)],
):
    result = set_reward_mode(db, user, body.mode, load_catalog_v3())
    db.commit()
    return result
