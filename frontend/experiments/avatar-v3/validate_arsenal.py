"""Validate experimental catalog against the approved plan and live legacy data."""
import json
from pathlib import Path
from collections import Counter

root = Path(__file__).resolve().parents[3]
folder = Path(__file__).resolve().parent
read = lambda p: json.loads(p.read_text(encoding="utf-8"))
draft = read(folder / "arsenal-v3-catalog.json")
plan = read(folder / "arsenal-v3-plan.json")
legacy = read(root / "backend/app/data/equipment.json")["equipment"]
items, cosmetics = draft["equipment"], draft["cosmetics"]
assert draft["status"] == "experimental_not_live"
assert len(items) == 250 and len(cosmetics) == 26
all_items = items + cosmetics
assert len({x["id"] for x in all_items}) == len(all_items)
old = {x["id"]: x for x in all_items if x["origin"] == "legacy"}
assert set(old) == {x["id"] for x in legacy}
for x in legacy:
    assert old[x["id"]]["legacy"] == x, x["id"]
assert sum(x["origin"] == "new" for x in items) == 172
for slot, quota in plan["slots"].items():
    group = [x for x in items if x["slot"] == slot]
    assert len(group) == quota["total"], slot
    assert Counter(x["track"] for x in group) == {k: quota[k] for k in ("murim", "cacador", "universal")}, slot
    assert Counter(x["rarity"] for x in group) == quota["rarities"], slot
assert all(x["slot"] == "cosmetico_capa" and x["legacy"]["slot"] == "capa" for x in cosmetics)
assert all(x["balanceStatus"] == "pending" and x["modelStatus"] == "pending" for x in items if x["origin"] == "new")
changes = {x["id"]: (x["legacy"]["rarityKey"], x["rarity"]) for x in items if x["origin"] == "legacy" and x["legacy"]["rarityKey"] != x["rarity"]}
assert changes == {x["id"]: (x["from"], x["to"]) for x in draft["proposedRarityPromotions"]}
assert all(a == "lendario" and b in ("mitico", "divino") for a,b in changes.values())
print("ARSENAL_V3_OK: 250 main, 26 cosmetics, 172 new, 104 legacy records preserved; proposed promotions:", len(changes))

# Conjuntos e famílias são planejamento visual, não modelos entregues.
sets, families = draft["sets"], draft["families"]
assert len(sets) == len({x["id"] for x in sets}) == 30
assert len(families) == len({x["id"] for x in families}) == 60
base_sets = read(root / "backend/app/data/equipment.json")["sets"]
assert {x["id"]: x["legacy"] for x in sets if x["origin"] == "legacy"} == {x["id"]: x for x in base_sets}
set_ids = {x["id"] for x in sets}
family_by_id = {x["id"]: x for x in families}
for x in all_items:
    assert x["setId"] in set_ids
    if x["origin"] == "legacy":
        assert x["setId"] == x["legacy"]["setId"]
for x in items:
    assert family_by_id[x["familyId"]]["slot"] == x["slot"]
for s in sets:
    if s["origin"] == "new":
        members = [x for x in items if x["setId"] == s["id"]]
        assert {x["slot"] for x in members} == set(plan["slots"])
        assert all(x["track"] == s["track"] for x in members)
assert Counter(f["slot"] for f in families) == {slot: 12 for slot in plan["slots"]}
print("ARSENAL_V3_SETS_OK: 30 sets, 60 planned visual families")
