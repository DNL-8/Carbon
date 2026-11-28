"""Package validated compressed GLBs with measured per-profile geometry."""
import argparse
import hashlib
import json
import shutil
import struct
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("input", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--revision", required=True)
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
manifest = {"revision": args.revision, "models": {}}
budgets = {"ultra": 330000, "high": 180000, "medium": 82000, "economy": 37000}
for style in ("murim", "cacador"):
    manifest["models"][style] = {}
    previous = float("inf")
    for profile, budget in budgets.items():
        stem = style if profile == "ultra" else style+"-"+profile
        candidates = list(args.input.rglob(stem+"-optimized.glb"))
        assert len(candidates) == 1, (style, profile, candidates)
        path = candidates[0]
        data = path.read_bytes()
        assert data[:4] == b"glTF" and len(data) <= 20_000_000
        length = struct.unpack_from("<I", data, 12)[0]
        doc = json.loads(data[20:20+length])
        assert set(doc.get("extensionsUsed", [])) & {"EXT_meshopt_compression", "KHR_meshopt_compression"}
        assert doc.get("skins") and all(len(s["joints"]) == 21 for s in doc["skins"])
        total = 0
        expressions = set()
        for node in doc["nodes"]:
            if "mesh" not in node:
                continue
            mesh = doc["meshes"][node["mesh"]]
            expressions.update(mesh.get("extras", {}).get("targetNames", []))
            for primitive in mesh["primitives"]:
                assert primitive.get("mode", 4) == 4
                attrs = primitive["attributes"]
                assert "JOINTS_0" in attrs and "WEIGHTS_0" in attrs
                accessor = primitive.get("indices", attrs["POSITION"])
                total += doc["accessors"][accessor]["count"] // 3
        assert {"Blink", "Focus", "Smile"} <= expressions, (style, profile, expressions)
        assert 0 < total <= budget and total < previous, (style, profile, total)
        previous = total
        target = args.output/(stem+".glb")
        shutil.copyfile(path, target)
        manifest["models"][style][profile] = {"file": target.name, "bytes": len(data),
                                             "triangles": total, "sha256": hashlib.sha256(data).hexdigest()}
(args.output/"manifest.json").write_text(json.dumps(manifest, indent=2)+"\n")
print(json.dumps(manifest))
