"""Original V3 prototype: normalized anatomical skin weights and modular sockets."""
import math
from collections import defaultdict

import bpy
from mathutils import Vector


def smooth(lo, hi, value):
    t = min(1.0, max(0.0, (value-lo)/(hi-lo)))
    return t*t*(3-2*t)


def blend(a, b, t):
    out = defaultdict(float)
    for k, v in a.items():
        out[k] += v*(1-t)
    for k, v in b.items():
        out[k] += v*t
    return dict(out)


def single(name):
    return {"RIG_"+name: 1.0}


def weights(point, width):
    x, _, z = point
    side = "R" if x >= 0 else "L"
    ax = abs(x)/width
    # Separate legs from pelvis with gradual transitions around each joint.
    leg = blend(single("Foot_"+side), single("Shin_"+side), smooth(.105,.19,z))
    leg = blend(leg, single("Thigh_"+side), smooth(.445,.565,z))
    trunk = blend(single("Pelvis"),single("Spine"),smooth(.96,1.13,z))
    trunk = blend(trunk,single("Chest"),smooth(1.16,1.34,z))
    trunk = blend(trunk,single("Neck"),smooth(1.47,1.58,z))
    trunk = blend(trunk,single("Head"),smooth(1.575,1.645,z))
    core = blend(leg,trunk,smooth(.83,.995,z))
    # A-pose arms: regional masks prevent the hands from pulling the waist.
    arm = blend(single("Hand_"+side),single("Forearm_"+side),smooth(.92,1.015,z))
    arm = blend(arm,single("UpperArm_"+side),smooth(1.10,1.235,z))
    arm = blend(arm,single("Clavicle_"+side),smooth(1.40,1.50,z))
    # Distal fingers extend below the previous vertical cutoff. Preserve hand
    # weights there without extending the arm influence into the central hips.
    lateral = smooth(.36,.43,ax)
    lower = smooth(.78,.87,z)*(1-lateral) + smooth(.70,.78,z)*lateral
    arm_mask = smooth(.20,.32,ax)*lower*(1-smooth(1.49,1.58,z))
    return blend(core,arm,arm_mask)


def validate_distal_weights(width):
    for sign, side in ((-1,"L"),(1,"R")):
        for x, z in ((.46,.815),(.49,.84),(.51,.865)):
            values = weights((sign*x*width,-.039,z),width)
            assert values.get("RIG_Hand_"+side,0)> .999, (side,x,z,values)
        for x, z in ((.10,.83),(.14,.90)):
            values = weights((sign*x*width,0,z),width)
            assert values.get("RIG_Hand_"+side,0)<1e-6, (side,x,z,values)
            assert abs(sum(values.values())-1)<1e-6, values


def rig_avatar(style, body, facial, hair, clothing, armor, gear):
    width = 1.10 if style == "cacador" else .97
    validate_distal_weights(width)
    data = bpy.data.armatures.new("V3_Skeleton")
    rig = bpy.data.objects.new("V3_Armature",data)
    bpy.context.collection.objects.link(rig)
    bpy.ops.object.select_all(action="DESELECT")
    rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")

    def bone(name, head, tail, parent=None):
        b = data.edit_bones.new("RIG_"+name)
        b.head, b.tail = head, tail
        if parent:
            b.parent = data.edit_bones["RIG_"+parent]
        return b

    bone("Pelvis",(0,0,.91),(0,0,1.04))
    bone("Spine",(0,0,1.04),(0,0,1.25),"Pelvis")
    bone("Chest",(0,0,1.25),(0,0,1.48),"Spine")
    bone("Neck",(0,0,1.48),(0,.007,1.61),"Chest")
    bone("Head",(0,.007,1.61),(0,.007,1.85),"Neck")
    bone("CapeUpper",(0,.225,1.45),(0,.285,1.02),"Chest")
    bone("CapeLower",(0,.285,1.02),(0,.32,.49),"CapeUpper")
    for sign, side in ((-1,"L"),(1,"R")):
        def q(x,y,z):
            return (sign*x*width,y,z)
        shoulder, elbow, wrist = q(.222,0,1.414),q(.365,0,1.167),q(.465,-.012,.955)
        hip,knee,ankle = q(.098,0,.914),q(.107,-.014,.505),q(.105,.010,.116)
        bone("Clavicle_"+side,q(.04,0,1.45),shoulder,"Chest")
        bone("UpperArm_"+side,shoulder,elbow,"Clavicle_"+side)
        bone("Forearm_"+side,elbow,wrist,"UpperArm_"+side)
        bone("Hand_"+side,wrist,q(.49,-.022,.84),"Forearm_"+side)
        bone("Thigh_"+side,hip,knee,"Pelvis")
        bone("Shin_"+side,knee,ankle,"Thigh_"+side)
        bone("Foot_"+side,ankle,q(.105,-.14,.045),"Shin_"+side)
    bpy.ops.object.mode_set(mode="OBJECT")
    rigid_heads = {obj.name for obj in facial+hair}
    objects = [body]+facial+hair+clothing+armor+gear
    max_error = 0.0
    count = 0
    for obj in objects:
        world = obj.matrix_world.copy()
        groups = {b.name:obj.vertex_groups.new(name=b.name) for b in data.bones}
        for v in obj.data.vertices:
            point = world @ v.co
            name = obj.name
            side = "R" if point.x >= 0 else "L"
            if name in rigid_heads or name.startswith("Helm_"):
                values = single("Head")
            elif name.startswith("Weapon_"):
                values = single("Hand_R")
            elif name.startswith("Cape_"):
                values = (single("Chest") if "Clasp" in name else
                          blend(single("CapeLower"),single("CapeUpper"),smooth(.90,1.16,point.z)))
            elif name.startswith("Armor_Pauldron"):
                values = single("UpperArm_"+side)
            elif name.startswith("Armor_Bracer"):
                values = single("Forearm_"+side)
            elif name.startswith("Armor_Greave"):
                values = single("Shin_"+side)
            elif name.startswith("Armor_Knee"):
                values = single("Shin_"+side)
            elif name.startswith("Armor_Hip"):
                values = single("Thigh_"+side)
            else:
                values = weights(point,width)
            chosen = sorted(((k,w) for k,w in values.items() if w>1e-5),
                            key=lambda kv:kv[1],reverse=True)[:4]
            total = sum(w for _,w in chosen)
            assert total>0 and math.isfinite(total)
            normalized = [(k,w/total) for k,w in chosen]
            max_error=max(max_error,abs(sum(w for _,w in normalized)-1))
            for k,w in normalized:
                groups[k].add([v.index],w,"REPLACE")
            count+=1
        obj.parent=rig
        obj.matrix_world=world
        modifier=obj.modifiers.new("V3 anatomical skin","ARMATURE")
        modifier.object=rig
        modifier.use_vertex_groups=True
    bpy.context.view_layer.update()
    assert len(data.bones)==21 and count>0 and max_error<1e-6
    return rig, {"bones":len(data.bones),"meshes":len(objects),"weighted_vertices":count,
                 "max_normalization_error":max_error,"influences_max":4}
