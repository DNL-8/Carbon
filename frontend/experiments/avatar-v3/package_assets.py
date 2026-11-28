"""Package only validated compressed GLBs; do not import source .blend or screenshots."""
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
for style in ("murim", "cacador"):
    candidates = list(args.input.rglob(style+"-optimized.glb"))
    assert len(candidates) == 1, (style, candidates)
    path = candidates[0]
    data = path.read_bytes()
    assert data[:4] == b"glTF" and len(data) <= 20_000_000
    length = struct.unpack_from("<I", data, 12)[0]
    doc = json.loads(data[20:20+length])
    assert set(doc.get("extensionsUsed",[])) & {"EXT_meshopt_compression","KHR_meshopt_compression"}
    target = args.output/(style+".glb")
    shutil.copyfile(path,target)
    manifest["models"][style] = {"file": target.name,"bytes":len(data),
                                "sha256":hashlib.sha256(data).hexdigest()}
(args.output/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
print(json.dumps(manifest))
