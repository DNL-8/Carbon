"""Isolated V3 armory domain rules; no live route, persistence or reward changes."""
import json
from collections import Counter
from collections.abc import Mapping
from functools import lru_cache
from pathlib import Path

from .equipment import BONUS_KEYS, DEFAULT_GEAR, gear_bonus, migrate_equipment_id, migrate_gear
from .progression import RANKS, REALMS

SLOTS_V3 = ("elmo", "peitoral", "calca", "botas", "arma")
COSMETIC_SLOT = "cosmetico_capa"
RARITIES_V3 = ("comum", "incomum", "raro", "epico", "lendario", "mitico", "divino")


def catalog_index(draft: dict) -> dict:
    if draft.get("version") != 3 or draft.get("status") != "experimental_not_live":
        raise ValueError("Catálogo experimental V3 inválido")
    records = draft["equipment"] + draft["cosmetics"]
    index = {item["id"]: item for item in records}
    if len(records) != 276 or len(index) != len(records):
        raise ValueError("Identificadores de equipamentos inválidos")
    return index


@lru_cache
def load_catalog_v3() -> dict:
    data = json.loads((Path(__file__).parent / "data/equipment_v3.json").read_text(encoding="utf-8"))
    catalog_index(data)
    return data


def migrate_owned(raw: list) -> list:
    """Preserve unknown IDs for manual recovery; never silently drop an entitlement."""
    if not isinstance(raw, list) or any(not isinstance(value, str) for value in raw):
        raise ValueError("Inventário inválido")
    return list(dict.fromkeys(migrate_equipment_id(value) or value for value in raw))


def validate_loadout(raw: Mapping, owned: list, draft: dict) -> dict:
    """Reject invalid slots and unowned items; track does not restrict cosmetic use."""
    if not isinstance(raw, Mapping) or set(raw) - {*SLOTS_V3, COSMETIC_SLOT}:
        raise ValueError("Slot V3 inválido")
    index = catalog_index(draft)
    possession = set(migrate_owned(owned))
    gear = {}
    for slot in (*SLOTS_V3, COSMETIC_SLOT):
        item_id = raw.get(slot)
        if item_id is not None:
            if not isinstance(item_id, str):
                raise ValueError("Identificador inválido")
            item_id = migrate_equipment_id(item_id) or item_id
            if item_id not in possession:
                raise ValueError("Equipamento não adquirido")
            if item_id not in index or index[item_id]["slot"] != slot:
                raise ValueError("Equipamento incompatível com o slot")
        gear[slot] = item_id
    return gear


def import_legacy_loadout(raw: dict, owned: list, draft: dict) -> dict:
    """Preview conversion without modifying or overwriting the original saved loadout."""
    if not isinstance(raw, dict):
        raise TypeError("Conjunto legado inválido")
    legacy = migrate_gear(raw)
    converted = {
        "elmo": legacy["elmo"],
        "peitoral": legacy["armadura"],
        "calca": None,
        "botas": None,
        "arma": legacy["arma"],
        COSMETIC_SLOT: legacy["capa"],
    }
    return validate_loadout(converted, owned, draft)


def requirement_met(item: dict, stats: dict) -> bool:
    """Use authoritative dual progression supplied by the server, never client ranks."""
    data = item.get("legacy") or item["balance"]
    req = data["requirement"]
    kind, target = req["tipo"], req["valor"]
    if kind == "inicial":
        return True
    rank = stats["dual"]["hunter"]["current"]["rank"]
    rank_order = next(i + 1 for i, row in enumerate(RANKS) if row["rank"] == rank)
    qi = stats["dual"]["murim"]["qiPoints"]
    if kind == "rank_cacador":
        return 1 <= target <= len(RANKS) and rank_order >= target
    if kind == "reino_murim":
        return 1 <= target <= len(REALMS) and qi >= REALMS[target - 1]["minQi"]
    if kind == "qualquer_trilha":
        hunter, murim = req["rankCacador"], req["reinoMurim"]
        if not (1 <= hunter <= len(RANKS) and 1 <= murim <= len(REALMS)):
            raise ValueError("Requisito universal inválido")
        return rank_order >= hunter or qi >= REALMS[murim - 1]["minQi"]
    raise ValueError("Requisito não suportado pelo catálogo V3")


def preview_acquisition(item_id: str, owned: list, stats: dict, coins: int, draft: dict) -> dict:
    """Quote only. Never grant ownership or debit coins; the future DB transaction must recheck."""
    item = catalog_index(draft).get(item_id)
    if item is None:
        raise ValueError("Equipamento inexistente")
    data = item.get("legacy") or item["balance"]
    if item_id in migrate_owned(owned):
        return {"status": "owned", "debit": 0}
    if not requirement_met(item, stats):
        return {"status": "locked", "debit": 0}
    price = data["priceCoins"] if data["acquisition"] == "purchase" else 0
    if coins < price:
        return {"status": "insufficient_coins", "debit": 0}
    return {"status": "eligible", "debit": price}


def preview_bonuses(raw: Mapping, owned: list, draft: dict) -> dict:
    """V3 preview: cape is visual only; legacy bonuses remain available in V2."""
    gear = validate_loadout(raw, owned, draft)
    index = catalog_index(draft)
    result = dict.fromkeys(BONUS_KEYS, 0)
    counts = Counter()
    for slot in SLOTS_V3:
        item_id = gear[slot]
        if item_id is None:
            continue
        item = index[item_id]
        data = item.get("legacy") or item["balance"]
        for key in BONUS_KEYS:
            result[key] += data[key]
        counts[item["setId"]] += 1
    active = []
    for definition in draft["sets"]:
        count = counts[definition["id"]]
        if count < 2:
            continue
        data = definition.get("legacy") or definition["balance"]
        bonus = data["fourPieceBonus"] if count >= 4 else data["twoPieceBonus"]
        for key in BONUS_KEYS:
            result[key] += bonus[key]
        active.append({"id": definition["id"], "equippedCount": count, "threshold": 4 if count >= 4 else 2})
    return {"bonuses": result, "activeSets": active, "cosmeticCape": gear[COSMETIC_SLOT]}


def preview_legacy_bonuses(raw: dict) -> dict:
    """Keep existing V2 calculation intact; V3 preview must not change earned rewards."""
    return gear_bonus(raw)


def default_v3_preview(owned: list, draft: dict) -> dict:
    return import_legacy_loadout(dict(DEFAULT_GEAR), owned, draft)
