"""V3 persistence and transaction service; no public routes enabled here."""
import json

from fastapi import HTTPException
from sqlalchemy import text
from sqlalchemy.engine import Connection

from .arsenal import ArmoryAction, mutate_arsenal, read_gear, read_requirement_stats, read_totals
from .config import get_settings
from .equipment import gear_bonus
from .equipment_v3 import (
    catalog_index,
    import_legacy_loadout,
    load_catalog_v3,
    migrate_owned,
    preview_acquisition,
    preview_bonuses,
    requirement_met,
    validate_loadout,
)


def read_v3(db: Connection, user: str, draft: dict) -> dict:
    legacy = read_gear(db, user)
    row = db.execute(text(
        "SELECT owned, equipped, reward_mode FROM fitness_arsenal_v3 WHERE user_id = :uid"
    ), {"uid": user}).mappings().first()
    extra = list(row["owned"]) if row else []
    owned = migrate_owned([*legacy["owned"], *extra])
    try:
        equipped = (validate_loadout(row["equipped"], owned, draft) if row else
                    import_legacy_loadout(legacy["equipped"], owned, draft))
    except (TypeError, ValueError):
        raise HTTPException(409, "Inventário requer revisão; dados preservados") from None
    return {"owned": owned, "newOwned": extra, "equipped": equipped,
            "rewardMode": row["reward_mode"] if row else "legacy"}


def save_v3(db: Connection, user: str, state: dict, draft: dict) -> None:
    index = catalog_index(draft)
    extra = state["newOwned"]
    if len(set(extra)) != len(extra) or any(
        ident not in index or index[ident]["origin"] != "new" for ident in extra
    ):
        raise HTTPException(409, "Inventário V3 inválido")
    equipped = validate_loadout(state["equipped"], state["owned"], draft)
    db.execute(text("""
        INSERT INTO fitness_arsenal_v3 (user_id, owned, equipped)
        VALUES (:uid, CAST(:owned AS jsonb), CAST(:equipped AS jsonb))
        ON CONFLICT (user_id) DO UPDATE SET
            owned = EXCLUDED.owned, equipped = EXCLUDED.equipped
    """), {"uid": user, "owned": json.dumps(extra), "equipped": json.dumps(equipped)})


def view_v3(db: Connection, user: str, draft: dict) -> dict:
    totals = read_totals(db, user)
    stats = read_requirement_stats(db, user, totals)
    state = read_v3(db, user, draft)
    equipped = state["equipped"]
    owned = set(state["owned"])
    items = []
    for item in draft["equipment"] + draft["cosmetics"]:
        data = item.get("legacy") or item["balance"]
        items.append({
            "id": item["id"], "name": item["name"], "slot": item["slot"],
            "track": item.get("track", {"rank_cacador": "cacador", "reino_murim": "murim"}.get(
                data["requirement"]["tipo"], "universal")),
            "rarity": item.get("rarity", data.get("rarityKey")),
            "familyId": item.get("familyId"), "setId": item["setId"],
            "priceCoins": data["priceCoins"], "acquisition": data["acquisition"],
            "requirement": data["requirement"], "powerBonusLabel": data["powerBonusLabel"],
            "owned": item["id"] in owned, "equipped": equipped.get(item["slot"]) == item["id"],
            "unlocked": requirement_met(item, stats),
        })
    return {"version": 3, "rewardMode": state["rewardMode"], "coins": totals["coins"],
            "items": items, "equipped": equipped,
            "preview": preview_bonuses(equipped, state["owned"], draft)}


def mutate_v3(db: Connection, user: str, action: str, item_id: str, draft: dict) -> dict:
    # Same per-owner lock as V2 buys, loadouts and reward writers. Caller commits once.
    totals = read_totals(db, user, lock=True)
    state = read_v3(db, user, draft)
    item = catalog_index(draft).get(item_id)
    if not item:
        raise HTTPException(404, "Equipamento inexistente")
    if action == "buy":
        stats = read_requirement_stats(db, user, totals)
        quote = preview_acquisition(item_id, state["owned"], stats, totals["coins"], draft)
        if quote["status"] == "owned":
            return {"id": item_id}
        if quote["status"] != "eligible":
            raise HTTPException(409, "Requisitos ou moedas insuficientes")
        if item["origin"] == "legacy":
            # Single source of truth for old rewards and purchases; same transaction.
            return mutate_arsenal(db, user, ArmoryAction(id=item_id, action="buy"))
        state["owned"].append(item_id)
        state["newOwned"].append(item_id)
        save_v3(db, user, state, draft)
        coins = totals["coins"] - quote["debit"]
        db.execute(text("UPDATE fitness_progress SET coins = :coins WHERE user_id = :uid"),
                   {"coins": coins, "uid": user})
        db.execute(text("""
            INSERT INTO fitness_progress_ledger
            (user_id, kind, title, xp_delta, coin_delta, total_xp, gold_coins)
            VALUES (:uid, 'armory_purchase', :title, 0, :delta, :xp, :coins)
        """), {"uid": user, "title": item["name"], "delta": -quote["debit"],
               "xp": totals["xp"], "coins": coins})
    elif action == "equip":
        if item_id not in state["owned"]:
            raise HTTPException(409, "Equipamento ainda nao adquirido")
        state["equipped"][item["slot"]] = item_id
        save_v3(db, user, state, draft)
    elif action == "unequip":
        if state["equipped"].get(item["slot"]) == item_id:
            state["equipped"][item["slot"]] = None
            save_v3(db, user, state, draft)
    else:
        raise HTTPException(400, "Ação inválida")
    return {"id": item_id}


def set_reward_mode(db: Connection, user: str, mode: str, draft: dict) -> dict:
    if mode not in ("legacy", "v3"):
        raise HTTPException(400, "Modo inválido")
    read_totals(db, user, lock=True)
    state = read_v3(db, user, draft)
    save_v3(db, user, state, draft)
    db.execute(text("UPDATE fitness_arsenal_v3 SET reward_mode=:mode WHERE user_id=:uid"),
               {"uid": user, "mode": mode})
    return {"mode": mode}


def effective_bonuses(db: Connection, user: str, legacy_equipped: dict | None = None,
                      *, enabled: bool | None = None) -> dict:
    if enabled is None:
        enabled = get_settings().enable_arsenal_v3
    if enabled:
        mode = db.execute(text("SELECT reward_mode FROM fitness_arsenal_v3 WHERE user_id=:uid"),
                          {"uid": user}).scalar_one_or_none()
        if mode == "v3":
            draft = load_catalog_v3()
            state = read_v3(db, user, draft)
            return preview_bonuses(state["equipped"], state["owned"], draft)["bonuses"]
    return gear_bonus(legacy_equipped if legacy_equipped is not None else read_gear(db, user)["equipped"])
