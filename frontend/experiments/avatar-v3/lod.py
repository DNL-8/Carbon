"""Generate separate reduced rigged GLBs, preserving morph-bearing meshes."""
import json
import math

import bpy

# Leave headroom for procedural equipment and aura.
ASSET_BUDGETS = {"high": 180000, "medium": 82000, "economy": 37000}


def count(obj):
    obj.data.calc_loop_triangles()
    return len(obj.data.loop_triangles)


def normalize(obj):
    for vertex in obj.data.vertices:
        weights = sorted(((g.group, g.weight) for g in vertex.groups if g.weight > 1e-6),
                         key=lambda pair: pair[1], reverse=True)
        assert weights, (obj.name, vertex.index)
        chosen = weights[:4]
        total = sum(w for _, w in chosen)
        assert total > 0 and math.isfinite(total)
        for group, _ in weights[4:]:
            obj.vertex_groups[group].remove([vertex.index])
        for group, weight in chosen:
            obj.vertex_groups[group].add([vertex.index], weight / total, "REPLACE")


def generate_lods(style, folder, rig, meshes):
    def select(obj):
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj

    report = {}
    morph_meshes = [obj for obj in meshes if obj.data.shape_keys]
    original_morphs = {obj.name: [key.name for key in obj.data.shape_keys.key_blocks]
                       for obj in morph_meshes}
    for profile, budget in ASSET_BUDGETS.items():
        before = sum(count(obj) for obj in meshes)
        # Keep facial expressions intact and do not decimate tiny components into nothing.
        fixed = [obj for obj in meshes if obj.data.shape_keys or count(obj) <= 24]
        dynamic = [obj for obj in meshes if obj not in fixed]
        fixed_count = sum(count(obj) for obj in fixed)
        assert fixed_count < budget, (profile, fixed_count)
        # Reserve a further margin for rounding and minimum component geometry.
        ratio = min(1, (budget-fixed_count-1000)/sum(count(obj) for obj in dynamic))
        assert ratio > 0, (profile, ratio)
        for obj in dynamic:
            select(obj)
            modifier = obj.modifiers.new("V3 LOD", "DECIMATE")
            modifier.ratio = max(ratio, min(1, 12/count(obj)))
            obj.modifiers.move(len(obj.modifiers)-1, 0)
            bpy.ops.object.modifier_apply(modifier=modifier.name)
            assert count(obj) > 0, (profile, obj.name)
            normalize(obj)
        total = sum(count(obj) for obj in meshes)
        assert 0 < total <= budget and total < before, (profile, total, budget, before)
        assert all([key.name for key in obj.data.shape_keys.key_blocks] == original_morphs[obj.name]
                   for obj in morph_meshes)
        select(rig)
        for obj in meshes:
            obj.select_set(True)
        path = folder / (style+"-"+profile+"-rigged.glb")
        bpy.ops.export_scene.gltf(filepath=str(path), export_format="GLB", use_selection=True,
                                 export_materials="EXPORT", export_morph=True, export_skins=True)
        assert path.stat().st_size < 20_000_000
        report[profile] = {"triangles": total, "budget": budget, "bytes": path.stat().st_size,
                           "bones": len(rig.data.bones), "morphMeshes": len(morph_meshes)}
    (folder/"lod-report.json").write_text(json.dumps(report, indent=2))
    print("AVATAR_V3_LOD", json.dumps(report), flush=True)
