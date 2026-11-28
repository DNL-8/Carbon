"""Conservative scenario and upper-bound checks, not training targets or live pricing."""
import json
from pathlib import Path
root = Path(__file__).resolve().parents[3]
folder = Path(__file__).resolve().parent
read = lambda p: json.loads(p.read_text(encoding="utf-8"))
draft = read(folder / "arsenal-v3-catalog.json")
old = read(root / "backend/app/data/equipment.json")["equipment"]
p = read(root / "backend/app/data/progression.json")
levels = {x["level"]: x["minXp"] for x in p["LEVEL_THRESHOLDS"]}
thresholds = {"rank_cacador": [levels[x["minLevel"]] for x in p["HUNTER_RANK_TIERS"]], "reino_murim": [x["startXp"] for x in p["MURIM_XP_CURVE_POINTS"]]}
new = [x for x in draft["equipment"] if x["origin"] == "new"]
def gate(x):
    req = x["balance"]["requirement"]
    if req["tipo"] == "qualquer_trilha":
        return min(thresholds["rank_cacador"][req["rankCacador"]-1], thresholds["reino_murim"][req["reinoMurim"]-1])
    return thresholds[req["tipo"]][req["valor"]-1]
def simulate(days, base):
    xp = coins = earned = week = max_delay = 0
    seen, owned, queue = set(), set(), []
    last = first28 = None
    for day in range(731):
        if day:
            weekday = (day-1)%7
            if weekday == 0: week = 0
            if weekday in ([0,2,4,5] if days == 4 else [0,1,3,4,5]):
                week += 1
                pay = int(base*.28+.5)+50
                coins += pay
                earned += pay
                xp += base+30
                if week == 3:
                    coins += 40
                    earned += 40
                    xp += 60
        for x in sorted(new, key=lambda x: (gate(x),x["balance"]["priceCoins"],x["id"])):
            if x["id"] not in seen and xp >= gate(x):
                seen.add(x["id"])
                queue.append((x,day))
        while queue and coins >= queue[0][0]["balance"]["priceCoins"]:
            x, unlock = queue.pop(0)
            coins -= x["balance"]["priceCoins"]
            owned.add(x["id"])
            max_delay = max(max_delay, day-unlock)
        assert coins >= 0
        if day == 28: first28 = {"xp":xp,"earned":earned,"coins":coins,"newOwned":len(owned)}
        if len(owned) == 172 and last is None: last = day
    assert len(owned) == 172 and not queue
    return {"days":days,"base":base,"day28":first28,"allNewDay":last,"maxDelay":max_delay,"balance":coins,"pending":len(queue)}
cases = [simulate(days,base) for days,base in ((4,120),(5,120),(4,220),(5,220))]
slots = ("elmo","peitoral","calca","botas","arma")
keys = ("xpBonusPercent","coinBonusPercent","bossDamageBonusPercent")
bounds = {}
for k in keys:
    previous = sum(max(x[k] for x in old if x["slot"] == s) for s in ("elmo","armadura","capa","arma"))
    proposed = sum(max((x.get("legacy") or x["balance"])[k] for x in draft["equipment"] if x["slot"] == s) for s in slots)
    # At most +10 set points with five pieces (4+1 or 2+2+1); with six, 4+2 gives +14.
    bounds[k] = {"old":previous+10,"new":proposed+10,"withLegacyCape":proposed+max(x[k] for x in old if x["slot"] == "capa")+14}
report = {"cases":cases,"conservativeUpperBounds":bounds,"newCollectionPrice":sum(x["balance"]["priceCoins"] for x in new),"limitations":["No equipment bonuses, no legacy purchases, no extra rewards beyond baseline sessions/missions; Murim XP floor only.","Upper bounds not necessarily attainable; legacy cape hypothetical if its bonuses and set participation are kept.","Not a recommendation for training frequency or pace; no user data."]}
assert report["newCollectionPrice"] == 32465
print(json.dumps(report,ensure_ascii=False,indent=2))
