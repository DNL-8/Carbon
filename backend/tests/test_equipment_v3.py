import json
import unittest
from pathlib import Path

from app.equipment import DEFAULT_GEAR, gear_bonus
from app.equipment_v3 import (
    catalog_index,
    default_v3_preview,
    import_legacy_loadout,
    migrate_owned,
    preview_acquisition,
    preview_bonuses,
    preview_legacy_bonuses,
    requirement_met,
    validate_loadout,
)

ROOT = Path(__file__).resolve().parents[2]
DRAFT = json.loads(
    (ROOT / "frontend/experiments/avatar-v3/arsenal-v3-catalog.json").read_text(encoding="utf-8")
)
STARTERS = ["elmo_couro_novato", "arma_bastao_treino"]


def stats(rank="F", qi=0):
    return {"dual": {"hunter": {"current": {"rank": rank}}, "murim": {"qiPoints": qi}}}


class EquipmentV3Tests(unittest.TestCase):
    def test_catalog_and_defaults(self):
        self.assertEqual(len(catalog_index(DRAFT)), 276)
        gear = default_v3_preview(STARTERS, DRAFT)
        self.assertEqual(gear["elmo"], STARTERS[0])
        self.assertIsNone(gear["calca"])
        self.assertIsNone(gear["botas"])

    def test_legacy_aliases_and_unknown_preserved(self):
        self.assertEqual(migrate_owned(["hm-scout-hood", STARTERS[0], "unknown-id"]),
                         [STARTERS[0], "unknown-id"])
        self.assertEqual(preview_legacy_bonuses(DEFAULT_GEAR), gear_bonus(DEFAULT_GEAR))

    def test_wrong_slot_and_unowned_rejected(self):
        with self.assertRaises(ValueError):
            validate_loadout({"calca": STARTERS[0]}, STARTERS, DRAFT)
        with self.assertRaises(ValueError):
            validate_loadout({"arma": STARTERS[1]}, [], DRAFT)
        with self.assertRaises(ValueError):
            validate_loadout({"unknown": None}, STARTERS, DRAFT)

    def test_cape_conversion_does_not_change_legacy(self):
        cape = DRAFT["cosmetics"][0]
        old = {**DEFAULT_GEAR, "capa": cape["id"]}
        gear = import_legacy_loadout(old, STARTERS + [cape["id"]], DRAFT)
        self.assertEqual(gear["cosmetico_capa"], cape["id"])
        self.assertEqual(old["capa"], cape["id"])
        before = preview_bonuses(gear, STARTERS + [cape["id"]], DRAFT)
        after = preview_bonuses({**gear, "cosmetico_capa": None}, STARTERS, DRAFT)
        self.assertEqual(before["bonuses"], after["bonuses"])

    def test_universal_or_condition(self):
        item = next(x for x in DRAFT["equipment"] if x["origin"] == "new"
                    and x["track"] == "universal" and x["balance"]["requirement"]["valor"] > 1)
        self.assertFalse(requirement_met(item, stats()))
        self.assertTrue(requirement_met(item, stats("S", 0)))
        self.assertTrue(requirement_met(item, stats("F", 10800)))

    def test_quote_no_mutation_and_ownership(self):
        item = next(x for x in DRAFT["equipment"] if x["origin"] == "new")
        owned = []
        self.assertEqual(preview_acquisition(item["id"], owned, stats("S", 10800), 0, DRAFT)
                         ["status"], "insufficient_coins")
        self.assertEqual(preview_acquisition(item["id"], owned, stats("S", 10800), 2000, DRAFT)
                         ["debit"], item["balance"]["priceCoins"])
        self.assertEqual(owned, [])
        self.assertEqual(preview_acquisition(item["id"], [item["id"]], stats(), 0, DRAFT),
                         {"status": "owned", "debit": 0})

    def test_all_new_requirements_at_final_progress(self):
        for item in DRAFT["equipment"]:
            if item["origin"] == "new":
                self.assertTrue(requirement_met(item, stats("S", 10800)), item["id"])

    def test_set_threshold_replaces_lower_bonus(self):
        definition = next(x for x in DRAFT["sets"] if x["origin"] == "new")
        gear = {}
        for item in DRAFT["equipment"]:
            if item["setId"] == definition["id"]:
                gear.setdefault(item["slot"], item["id"])
        owned = list(gear.values())
        two = dict(list(gear.items())[:2])
        self.assertEqual(preview_bonuses(two, owned, DRAFT)["activeSets"][0]["threshold"], 2)
        full = preview_bonuses(gear, owned, DRAFT)
        self.assertEqual(full["activeSets"][0]["threshold"], 4)
        key = {"xp": "xpBonusPercent", "coins": "coinBonusPercent",
               "boss": "bossDamageBonusPercent"}[definition["specialty"]]
        items = catalog_index(DRAFT)
        expected = sum(items[item]["balance"][key] for item in owned) + 10
        self.assertEqual(full["bonuses"][key], expected)


if __name__ == "__main__":
    unittest.main()
