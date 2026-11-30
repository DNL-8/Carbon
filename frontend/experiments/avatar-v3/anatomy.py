"""Avatar V3 — original procedural anatomical blockout, phase 2: facial detail prototypes.
Run: blender -b --factory-startup --python-exit-code 1 --python anatomy.py -- output
Blender coordinates: X across, -Y forward, Z up; units in metres.
"""
import bpy
import bmesh
import json
import math
import sys
from pathlib import Path
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).resolve().parent))
from rig import rig_avatar
from lod import generate_lods

ARGS = sys.argv[sys.argv.index("--")+1:]
OUT = Path(ARGS[0]).resolve()
STYLES = (ARGS[1],) if len(ARGS)>1 else ("murim","cacador")
assert all(s in ("murim","cacador") for s in STYLES)
MODE = ARGS[2] if len(ARGS)>2 else "generate"
assert MODE in ("generate","render")
OUT.mkdir(parents=True, exist_ok=True)

def activate(obj):
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

def ellipsoid(name, center, radii, rotation=None, segments=40, rings=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=center)
    obj=bpy.context.object
    obj.name=name
    obj.scale=radii
    if rotation is not None:
        obj.rotation_mode='QUATERNION'
        obj.rotation_quaternion=rotation
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return obj

def muscle(name, a, b, rx, ry, extension=1.0):
    a,b=Vector(a),Vector(b)
    delta=b-a
    return ellipsoid(name,(a+b)/2,(rx,ry,delta.length*extension/2),delta.to_track_quat('Z','Y'))

def add_body(style):
    hunter=style=='cacador'
    width=1.10 if hunter else .97
    mass=1.12 if hunter else .95
    parts=[]
    def e(name, p, r):
        parts.append(ellipsoid(name,p,r))
    def m(name,a,b,rx,ry,extension=1.15):
        parts.append(muscle(name,a,b,rx,ry,extension))
    # Overlapping primary and secondary forms, subsequently fused and smoothed.
    e('Pelvis',(0,0,.94),(.175*width,.118*mass,.145))
    e('Abdomen',(0,0,1.115),(.153*width,.105*mass,.224))
    e('Ribcage',(0,.015,1.32),(.225*width,.124*mass,.235))
    e('UpperChest',(0,.005,1.43),(.205*width,.11*mass,.112))
    e('Neck',(0,.008,1.555),(.073*mass,.073*mass,.119))
    e('Cranium',(0,.007,1.733),(.100*width,.106,.125))
    # Broad continuous mask rather than disconnected secondary facial spheres.
    e('FacePlane',(0,-.019,1.695),(.087*width,.091,.105))
    e('Jaw',(0,-.018,1.662),(.084*width if hunter else .076*width,.084,.078))
    e('Chin',(0,-.043,1.628),(.047 if hunter else .040,.058,.038))
    e('MuzzlePlane',(0,-.058,1.653),(.045,.047,.032))
    e('NasalBridge',(0,-.085,1.717),(.0185,.030,.043 if hunter else .040))
    e('NasalTip',(0,-.109,1.690),(.018,.020,.016))
    e('NasalWing_L',(-.014,-.101,1.686),(.010,.017,.011))
    e('NasalWing_R',(.014,-.101,1.686),(.010,.017,.011))
    for s in (-1,1):
        def q(x,y,z): return (s*x,y,z)
        e('Ear',q(.096*width,.004,1.716),(.016,.025,.038))
        e('BrowPlane',q(.046*width,-.064,1.752),(.041,.032,.017))
        e('CheekPlane',q(.056*width,-.043,1.696),(.034,.039,.047))
        if hunter:
            e('JawAngle',q(.055*width,-.014,1.651),(.034,.060,.044))
        # Chest, obliques and back, defined through broad continuous forms.
        e('Pectoral',q(.101*width,-.064,1.383),(.122*width,.085*mass,.092))
        m('Trapezius',q(.045,.04,1.53),q(.219*width,.025,1.428),.069*mass,.081)
        m('Latissimus',q(.181*width,.066,1.36),q(.101*width,.048,1.16),.080*mass,.069)
        m('Oblique',q(.134*width,-.023,1.23),q(.109*width,-.026,1.035),.055*mass,.058)
        for z in (1.12,1.195,1.265):
            e('AbdominalPlane',q(.047*width,-.081,z),(.054*width,.035*mass,.048))
        shoulder=q(.222*width,0,1.414)
        elbow=q(.365*width,0,1.167)
        wrist=q(.465*width,-.012,.955)
        e('Deltoid',shoulder,(.087*mass,.086*mass,.100))
        m('UpperArm',shoulder,elbow,.061*mass,.065*mass)
        m('Biceps',q(.252*width,-.039,1.37),q(.345*width,-.034,1.20),.047*mass,.053*mass,1.30)
        m('Triceps',q(.250*width,.039,1.37),q(.350*width,.024,1.20),.049*mass,.055*mass,1.30)
        e('Elbow',elbow,(.046*mass,.047*mass,.051))
        m('Forearm',elbow,wrist,.046*mass,.044*mass)
        m('ForearmFlexors',q(.379*width,-.013,1.15),q(.442*width,-.016,1.01),.046*mass,.039*mass,1.35)
        e('Wrist',wrist,(.032,.031,.044))
        e('Palm',q(.482*width,-.014,.913),(.044,.027,.063))
        # Slightly flexed fingers, tapering from knuckle to fingertip.
        # Keep the palm, wrist, and weapon socket positions unchanged.
        for i,length in enumerate((.061,.075,.070,.055)):
            x=(.450+.021*i)*width
            a=q(x,-.017,.890)
            joint=q(x+.006*width,-.025,.890-length*.54)
            b=q(x+.010*width,-.039,.890-length)
            m('FingerProximal',a,joint,.010,.012,1.65)
            m('FingerDistal',joint,b,.0085,.010,1.65)
            e('Fingertip',b,(.0085,.010,.011))
        m('Thumb',q(.456*width,-.020,.938),q(.427*width,-.042,.880),.015,.014,1.22)
        hip=q(.098*width,0,.914)
        knee=q(.107*width,-.014,.505)
        ankle=q(.105*width,.010,.116)
        e('Gluteal',q(.101*width,.066,.919),(.103*width,.101*mass,.145))
        m('Thigh',hip,knee,.094*mass,.091*mass)
        m('Quadriceps',q(.099*width,-.035,.857),q(.103*width,-.050,.588),.079*mass,.079*mass,1.25)
        e('Knee',knee,(.062,.068,.070))
        m('Shin',knee,ankle,.055,.054)
        m('Calf',q(.107*width,.042,.461),q(.105*width,.042,.245),.066*mass,.066*mass,1.32)
        e('Ankle',ankle,(.044,.046,.060))
        e('Foot',q(.105*width,-.047,.060),(.057,.112,.053))
        e('ToePlane',q(.105*width,-.112,.041),(.056,.054,.034))
    bpy.ops.object.select_all(action='DESELECT')
    for obj in parts: obj.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    bpy.ops.object.join()
    body=bpy.context.object
    body.name=style+'_anatomy_sculpt'
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    body.data.remesh_voxel_size=.00165
    bpy.ops.object.voxel_remesh()
    # Blend facial planes locally, leaving the body and socket landmarks intact.
    head_group=body.vertex_groups.new(name='FacialBlend')
    for v in body.data.vertices:
        weight=max(0.0,min(1.0,(v.co.z-1.60)/.045))
        if weight>0:
            head_group.add([v.index],weight,'REPLACE')
    blend=body.modifiers.new('Blend facial planes','SMOOTH')
    blend.vertex_group=head_group.name
    blend.factor=.75
    blend.iterations=24
    bpy.ops.object.modifier_apply(modifier=blend.name)
    # Applying a modifier can invalidate the original RNA group handle or
    # discard the group. Resolve it again from the current object by name.
    applied_group=body.vertex_groups.get('FacialBlend')
    if applied_group is not None:
        body.vertex_groups.remove(applied_group)
    assert body.vertex_groups.get('FacialBlend') is None
    # Sculpt shallow orbital recesses on the fused surface, without opening holes.
    for v in body.data.vertices:
        x,y,z=v.co
        if y<-.055 and 1.70<z<1.77:
            dx=(abs(x)-.046*width)/.022
            dz=(z-1.733)/.016
            v.co.y+=.012*math.exp(-dx*dx-dz*dz)
    smooth=body.modifiers.new('Fuse anatomical forms','SMOOTH')
    smooth.factor=.7
    smooth.iterations=8
    bpy.ops.object.modifier_apply(modifier=smooth.name)
    for face in body.data.polygons: face.use_smooth=True
    color=(.220,.105,.060,1) if hunter else (.37,.29,.24,1)
    material=bpy.data.materials.new('Mercenary dark skin' if hunter else 'Neutral sculpt clay')
    material.diffuse_color=color
    material.use_nodes=True
    bsdf=material.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value=color
    bsdf.inputs['Roughness'].default_value=.78
    body.data.materials.clear()
    body.data.materials.append(material)
    return body

def face_details(style, skin, surface):
    """Closed facial parts, simple blendshapes; no facial rig or baked detail yet."""
    hunter=style=='cacador'
    width=1.10 if hunter else .97
    parts=[]
    def material(name,color,roughness):
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=(*color,1)
        mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=(*color,1)
        shader.inputs['Roughness'].default_value=roughness
        return mat
    white=material('Eye ivory',(.78,.75,.67),.34)
    iris=material('Iris blue' if hunter else 'Iris amber',(.055,.22,.37) if hunter else (.32,.12,.035),.32)
    dark=material('Pupil and brows',(.026,.017,.014),.47)
    lips=material('Lip clay',(.193,.090,.071) if hunter else (.30,.185,.153),.72)
    beard=material('Mercenary beard',(.041,.025,.019),.88) if hunter else None
    def attach(obj,mat):
        obj.data.materials.append(mat)
        for f in obj.data.polygons: f.use_smooth=True
        parts.append(obj)
        return obj
    def shape(obj,name,transform):
        if obj.data.shape_keys is None: obj.shape_key_add(name='Basis')
        key=obj.shape_key_add(name=name)
        for vertex in key.data: vertex.co=transform(vertex.co.copy())
    def part(name,center,radii,mat):
        return attach(ellipsoid(name,center,radii,segments=32,rings=20),mat)
    def front_depth(x,z):
        # The decimated body is the runtime surface; its transforms were applied.
        hit,location,_,_=surface.ray_cast(Vector((x,-.35,z)),Vector((0,1,0)))
        if not hit:
            raise RuntimeError(f'No facial surface at {x:.4f}, {z:.4f}')
        return location.y
    def relief(obj, offset=.001):
        # Bend a closed thin detail along the surface while retaining thickness.
        cx,_,cz=obj.location
        center=front_depth(cx,cz)
        obj.location.y=center-offset
        for vertex in obj.data.vertices:
            x,y,z=vertex.co
            hit,location,_,_=surface.ray_cast(
                Vector((cx+x,-.35,cz+z)),Vector((0,1,0)))
            if hit:
                vertex.co.y=y+max(-.018,min(.018,location.y-center))
        obj.data.update()
        return obj
    def ring(name,center,rx,rz,r,mat,tilt):
        # Closed almond-shaped eyelid rim with a rounded cross-section.
        verts=[]; faces=[]; n=64; sides=10
        for i in range(n):
            t=2*math.pi*i/n
            cx=rx*math.cos(t)
            cz=rz*math.sin(t)+tilt*math.cos(t)
            for j in range(sides):
                u=2*math.pi*j/sides
                verts.append((cx+r*math.cos(t)*math.cos(u),
                              r*math.sin(u),
                              cz+r*math.sin(t)*math.cos(u)))
        for i in range(n):
            for j in range(sides):
                a=i*sides+j; b=((i+1)%n)*sides+j
                c=((i+1)%n)*sides+(j+1)%sides; d=i*sides+(j+1)%sides
                faces.append((a,b,c,d))
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(verts,[],faces)
        mesh.update()
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh);bm.free()
        obj=bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(obj)
        obj.location=center
        return attach(obj,mat)
    for sign,side in [(-1,'L'),(1,'R')]:
        x=sign*.046*width
        z=1.733
        orbit=front_depth(x,z)
        eye=part('Eye_'+side,(x,orbit+.002,z),(.022,.013,.0105),white)
        color=part('Iris_'+side,(x,orbit-.010,z),(.0075,.0025,.0075),iris)
        pupil=part('Pupil_'+side,(x,orbit-.012,z),(.0034,.0015,.0038),dark)
        lid=ring('Eyelid_'+side,(x,orbit-.009,z),.022,.0105,.0015,skin,sign*.0014)
        for obj in (eye,color,pupil,lid):
            shape(obj,'Blink',lambda v:(v.x,v.y,v.z*.09))
            shape(obj,'Focus',lambda v:(v.x,v.y,v.z*.63))
        brow=relief(attach(ellipsoid('Brow_'+side,(x,0,1.755),(.024,.0022,.0036 if hunter else .0027),
                    segments=32,rings=20),dark),.0008)
        shape(brow,'Focus',lambda v:(v.x,v.y,v.z+sign*v.x*.22-.003))
    # Lower relief keeps the lips closer to the fused facial surface.
    mouth=relief(part('LowerLip',(0,0,1.648),(.023,.0025,.0028),lips),.001)
    upper=relief(part('UpperLip',(0,0,1.653),(.023,.002,.0024),lips),.001)
    for obj in (mouth,upper):
        shape(obj,'Smile',lambda v:(v.x*1.08,v.y,v.z+.006*(abs(v.x)/.026)**2))
    if hunter:
        # Thin overlapping modules, still seven named pieces for compatibility.
        # Keep the upper edge below the lips and preserve Smile.
        def beard_piece(name,center,radii):
            return relief(attach(ellipsoid(name,center,radii,segments=20,rings=12),beard),.0012)
        beard_piece('Beard_Chin',(0,0,1.624),(.042,.0018,.014))
        for s,side in [(-1,'L'),(1,'R')]:
            beard_piece('Beard_Jaw_'+side,(s*.039,0,1.635),(.030,.0018,.016))
            beard_piece('Beard_Side_'+side,(s*.060,0,1.654),(.016,.0016,.022))
            beard_piece('Beard_Moustache_'+side,(s*.012,0,1.664),(.014,.0014,.0028))
    return parts

def hair_details(style):
    """Closed sculpted locks with custom tapered profiles; separate modular hair meshes."""
    hunter=style=='cacador'
    width=1.10 if hunter else .97
    parts=[]
    def material(name,color):
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=(*color,1)
        mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=(*color,1)
        shader.inputs['Roughness'].default_value=.48
        return mat
    base=material('Hair base',(.022,.019,.028) if hunter else (.035,.024,.025))
    sheen=material('Hair lock',(.030,.026,.037) if hunter else (.047,.031,.030))
    def attach(obj,mat):
        obj.data.materials.append(mat)
        for f in obj.data.polygons:f.use_smooth=True
        parts.append(obj)
        return obj
    # Cap follows the upper cranium. A closed, flattened lower surface avoids open hair cards.
    attach(ellipsoid('Hair_Crown',(0,.014,1.804),(.104*width,.108,.060 if hunter else .066),segments=40,rings=24),base)
    # Continuous rear layer joins crown and side locks.
    attach(ellipsoid('Hair_Nape',(0,.059,1.763 if hunter else 1.750),
                    (.093*width,.064,.075 if hunter else .099),segments=32,rings=20),base)
    def lock(name,points,radii,mat):
        # Catmull-Rom centreline, elliptical cross sections and closed end caps.
        # Build in metres with the local frame transported against the prior tangent.
        ps=[Vector(p) for p in points]
        samples=[];rs=[]
        for i in range(len(ps)-1):
            a,b,c,d=ps[max(0,i-1)],ps[i],ps[i+1],ps[min(len(ps)-1,i+2)]
            for j in range(8):
                t=j/8
                samples.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t))
                rs.append((1-t)*radii[i]+t*radii[i+1])
        samples.append(ps[-1]);rs.append(radii[-1])
        verts=[];faces=[];sides=10;axis=None
        for i,(point,r) in enumerate(zip(samples,rs)):
            tangent=(samples[min(len(samples)-1,i+1)]-samples[max(0,i-1)]).normalized()
            if axis is None: axis=Vector((0,1,0))
            axis=axis-tangent*axis.dot(tangent)
            if axis.length<1e-6: axis=tangent.cross(Vector((1,0,0)))
            axis.normalize()
            other=tangent.cross(axis).normalized()
            for j in range(sides):
                t=2*math.pi*j/sides
                flute=1+.045*math.cos(3*t)
                verts.append(tuple(point+axis*(r*.65*flute*math.cos(t))+other*(r*flute*math.sin(t))))
        for i in range(len(samples)-1):
            for j in range(sides):
                n=(j+1)%sides
                faces.append((i*sides+j,i*sides+n,(i+1)*sides+n,(i+1)*sides+j))
        faces.append(tuple(reversed(range(sides))))
        faces.append(tuple(range((len(samples)-1)*sides,len(samples)*sides)))
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(verts,[],faces);mesh.update()
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh);bm.free()
        obj=bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(obj)
        return attach(obj,mat)
    for i in range(9):
        # Shallow overlapping parallel ridges instead of radial tufts.
        x=(i-4)*.020*width
        falloff=abs(i-4)/4
        if hunter:
            points=[(x,-.073,1.810-.010*falloff),
                    (x*.96,-.038,1.848-.020*falloff),
                    (x*.91,.012,1.859-.025*falloff),
                    (x*.85,.061,1.840-.018*falloff),
                    (x*.75,.089,1.800-.009*falloff)]
            radii=[.008,.014,.015,.012,.0025]
        else:
            points=[(x,-.064,1.820-.013*falloff),
                    (x*.98,-.025,1.856-.020*falloff),
                    (x*.85,.031,1.864-.022*falloff),
                    (x*.62,.085,1.837-.016*falloff),
                    (x*.35,.119,1.803)]
            radii=[.009,.017,.018,.014,.0025]
        lock(f'Hair_Sweep_{i:02}',points,radii,sheen if i%3==0 else base)
    for sign,side in [(-1,'L'),(1,'R')]:
        for i in range(4):
            x=sign*(.078+.005*i)*width
            if hunter:
                points=[(x,.006+i*.011,1.816),(x*1.01,.022+i*.010,1.783),(x*.91,.049+i*.010,1.756+i*.004)]
            else:
                points=[(x,.020+i*.014,1.820),(x*1.10,.040+i*.012,1.725),(x*.90,.081+i*.014,1.615-i*.013),(x*.65,.115+i*.010,1.510-i*.012)]
            lock(f'Hair_Side_{side}_{i:02}',points,[.013,.011,.002] if hunter else [.017,.017,.012,.002],sheen if i%2==0 else base)
        for i in range(3):
            # Forehead locks stop above the eye line.
            points=[(sign*.025*width,-.065,1.819),(sign*(.039+.010*i)*width,-.064,1.842),(sign*(.073+.004*i)*width,-.023,1.835)] if hunter else [(sign*.025*width,-.047,1.847),(sign*(.039+.010*i)*width,-.088,1.809),(sign*(.073+.004*i)*width,-.093,1.772+i*.004)]
            lock(f'Hair_Fringe_{side}_{i:02}',points,[.011,.009,.0017] if hunter else [.017,.013,.0017],sheen if i==0 else base)
    if not hunter:
        attach(ellipsoid('Hair_Tie',(0,.108,1.802),(.038,.033,.031),segments=24,rings=16),sheen)
        for i in range(6):
            x=(i-2.5)*.012
            lock(f'Hair_Tail_{i:02}',[(x,.110,1.811),(x*1.3,.152,1.723),(x*1.6,.163,1.585),(x*1.4,.151,1.447),(x,.178,1.375-i*.009)],[.017,.020,.018,.012,.0016],sheen if i%2==0 else base)
    return parts

def clothing_details(style):
    """Closed layered garments with geometric folds; static fit prototypes, not cloth simulation."""
    hunter=style=='cacador'
    w=1.10 if hunter else .97
    m=1.12 if hunter else .95
    parts=[]
    def material(name,color,roughness,metal=0):
        mat=bpy.data.materials.new(name);mat.diffuse_color=(*color,1);mat.use_nodes=True
        bsdf=mat.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value=(*color,1)
        bsdf.inputs['Roughness'].default_value=roughness
        bsdf.inputs['Metallic'].default_value=metal
        return mat
    cloth=material('Mercenary navy gambeson' if hunter else 'Murim ink silk',(.027,.046,.073) if hunter else (.048,.028,.034),.87 if hunter else .65)
    trim=material('Mercenary worn leather' if hunter else 'Murim bronze embroidery',(.090,.045,.020) if hunter else (.36,.17,.041),.80 if hunter else .51)
    inner=material('Mercenary charcoal trousers' if hunter else 'Murim wine fabric',(.033,.032,.036) if hunter else (.16,.034,.031),.83)
    boot=material('Worn boot leather' if hunter else 'Dark martial boots',(.058,.035,.021) if hunter else (.035,.024,.028),.79)
    metal=material('Aged steel hardware' if hunter else 'Bronze clasp',(.26,.28,.30) if hunter else (.34,.20,.063),.44,.75)
    def attach(obj,mat):
        obj.data.materials.append(mat)
        for f in obj.data.polygons:f.use_smooth=True
        parts.append(obj);return obj
    def shell(name,rings,mat,folds=0,amp=.0,n=64):
        # z, x-centre, y-centre, horizontal radius, depth radius; closed endcaps.
        verts=[];faces=[]
        for k,(z,x,y,rx,ry) in enumerate(rings):
            for i in range(n):
                theta=2*math.pi*i/n
                f=1+amp*math.cos(folds*theta+k*.08) if folds else 1
                verts.append((x+rx*f*math.cos(theta),y+ry*f*math.sin(theta),z))
        for k in range(len(rings)-1):
            for i in range(n):
                j=(i+1)%n
                faces.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
        faces.append(tuple(reversed(range(n))))
        faces.append(tuple(range((len(rings)-1)*n,len(rings)*n)))
        mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
        bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh);bm.free()
        obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
        return attach(obj,mat)
    def solid(name,center,radii,mat):
        return attach(ellipsoid(name,center,radii,segments=24,rings=16),mat)
    def seam(name,a,b,rx,ry,mat):
        obj=muscle(name,a,b,rx,ry,1.08)
        return attach(obj,mat)
    # Upper garment and hip coverage. Extra allowance around the body forms.
    shell('Cloth_Gambeson' if hunter else 'Cloth_RobeTorso',[
        (.83,0,0,.205*w,.155*m),(.93,0,0,.206*w,.163*m),
        (1.02,0,0,.184*w,.151*m),(1.12,0,0,.182*w,.148*m),
        (1.23,0,-.005,.230*w,.182*m),(1.34,0,-.006,.263*w,.200*m),
        (1.43,0,-.005,.275*w,.190*m),(1.48,0,.002,.259*w,.160*m),
        (1.51,0,.012,.235*w,.145*m),(1.535,0,.014,.190*w,.129*m),
        (1.56,0,.010,.137*w,.112*m),(1.585,0,.008,.092*m,.099*m)],
        cloth,folds=14 if hunter else 8,amp=.018 if hunter else .016)
    # Layered stand collar extends above the trapezius transition. The neck
    # remains exposed above the collar, while the shoulder yoke is covered.
    shell('Cloth_Collar',[
        (1.55,0,.010,.148*w,.123*m),(1.575,0,.008,.114*w,.109*m),
        (1.599,0,.008,.090*m,.097*m),(1.607,0,.008,.087*m,.095*m)],
        inner if not hunter else cloth,n=64)
    shell('Cloth_CollarBinding',[
        (1.595,0,.008,.092*m,.099*m),(1.607,0,.008,.089*m,.097*m)],
        trim,n=64)
    shell('Cloth_Belt',[(.99,0,0,.193*w,.164*m),(1.035,0,0,.193*w,.163*m)],trim,folds=0,n=48)
    solid('Cloth_BeltClasp',(0,-.17*m,1.012),(.033,.013,.025),metal)
    for s,side in [(-1,'L'),(1,'R')]:
        # Long sleeves and trousers follow the original A-pose centres.
        shell('Cloth_Sleeve_'+side,[
            (.96,s*.465*w,-.012,.044*m,.045*m),(1.00,s*.445*w,-.010,.055*m,.055*m),
            (1.10,s*.397*w,-.003,.074*m,.081*m),(1.17,s*.365*w,-.003,.079*m,.086*m),
            (1.29,s*.30*w,-.003,.094*m,.104*m),(1.39,s*.245*w,-.003,.113*m,.123*m),
            (1.46,s*.222*w,-.003,.116*m,.124*m),
            (1.50,s*.193*w,.002,.105*m,.108*m),
            (1.525,s*.174*w,.010,.081*m,.086*m)],
            cloth,folds=9,amp=.019,n=48)
        shell('Cloth_Cuff_'+side,[(.96,s*.465*w,-.012,.049*m,.050*m),(1.005,s*.443*w,-.009,.059*m,.060*m)],trim,n=40)
        shell('Cloth_Trouser_'+side,[
            (.20,s*.105*w,.01,.063*m,.065*m),(.32,s*.105*w,.013,.093*m,.094*m),
            (.49,s*.107*w,-.012,.092*m,.101*m),(.59,s*.104*w,-.025,.118*m,.132*m),
            (.76,s*.101*w,-.012,.126*m,.143*m),(.94,s*.098*w,.016,.139*m,.167*m)],inner,folds=8,amp=.028,n=48)
        shell('Cloth_BootShaft_'+side,[
            (.045,s*.105*w,-.062,.079,.141),(.10,s*.105*w,-.037,.079,.115),
            (.16,s*.105*w,.012,.060,.065),(.25,s*.105*w,.022,.076*m,.092*m),
            (.34,s*.105*w,.027,.095*m,.104*m)],boot,folds=5,amp=.022,n=48)
        solid('Cloth_BootToe_'+side,(s*.105*w,-.095,.053),(.075,.121,.056),boot)
        shell('Cloth_BootCuff_'+side,[(.31,s*.105*w,.027,.098*m,.107*m),(.35,s*.105*w,.027,.099*m,.107*m)],trim,n=40)
        if hunter:
            # Raised quilting rows on the front of a padded gambeson.
            for i in range(4):
                x=s*(.035+i*.045)*w
                front=-.202*m*math.sqrt(max(.25,1-(x/(.263*w))**2))
                seam(f'Cloth_Quilt_{side}_{i}',(x,front,1.30),(x*.90,front*.87,1.075),.006,.008,trim if i==3 else cloth)
            solid('Cloth_Pouch_'+side,(s*.16*w,-.12*m,.965),(.048,.033,.071),trim)
            solid('Cloth_PouchStud_'+side,(s*.16*w,-.154*m,.983),(.011,.006,.009),metal)
        else:
            # Crossed robe lapels and flowing split outer skirts.
            # Segmented lapels follow the expanded yoke and chest instead of
            # a straight strip that can sink into the garment between endpoints.
            lapel=[(s*.076,-.126*m,1.57),(s*.108,-.164*m,1.48),
                   (s*.055,-.199*m,1.36),(-s*.033,-.188*m,1.23),
                   (-s*.120,-.169*m,1.05)]
            for i,(a,b) in enumerate(zip(lapel,lapel[1:])):
                suffix=side if i==0 else f'{side}_{i}'
                seam('Cloth_Lapel_'+suffix,a,b,.021,.012,inner)
                edge_a=(a[0],a[1]-.013*m,a[2])
                edge_b=(b[0],b[1]-.013*m,b[2])
                seam('Cloth_LapelTrim_'+suffix,edge_a,edge_b,.006,.006,trim)
            shell('Cloth_RobeSkirt_'+side,[
                (.49,s*.145*w,.02,.148*w,.138*m),(.62,s*.139*w,.01,.135*w,.145*m),
                (.78,s*.126*w,.006,.116*w,.151*m),(.98,s*.103*w,0,.102*w,.157*m)],cloth,folds=10,amp=.055,n=48)
    return parts

def armor_details(style):
    """Removable, thick curved plates. Static prototype, not collision-certified."""
    hunter=style=='cacador'
    w=1.10 if hunter else .97
    mass=1.12 if hunter else .95
    parts=[]
    def material(name,color,metal,rough):
        mat=bpy.data.materials.new(name);mat.diffuse_color=(*color,1);mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=(*color,1)
        shader.inputs['Metallic'].default_value=metal
        shader.inputs['Roughness'].default_value=rough
        return mat
    plate=material('Mercenary aged steel' if hunter else 'Murim dark bronze',(.27,.30,.34) if hunter else (.12,.076,.037),.81,.42)
    edge=material('Mercenary steel edges' if hunter else 'Murim gilded bronze',(.40,.43,.46) if hunter else (.49,.26,.058),.75,.36)
    leather=material('Armor dark leather',(.065,.037,.022),0,.85)
    def attach(obj,mat):
        obj.data.materials.append(mat)
        for f in obj.data.polygons:f.use_smooth=True
        parts.append(obj);return obj
    def rivet(name,center,radii,mat=edge):
        return attach(ellipsoid(name,center,radii,segments=12,rings=8),mat)
    def patch(name,rings,start,end,mat,thick=.006,n=40):
        # Each ring is z,x,y,rx,ry. A thick closed sector with bridged boundaries.
        # The angular span is less than 360 degrees, even for the crown.
        verts=[];faces=[];nr=len(rings);stride=n+1;layer=nr*stride
        for inset in (0,thick):
            for z,x,y,rx,ry in rings:
                assert rx>inset and ry>inset
                for i in range(stride):
                    theta=start+(end-start)*i/n
                    verts.append((x+(rx-inset)*math.sin(theta),y-(ry-inset)*math.cos(theta),z))
        for k in range(nr-1):
            for i in range(n):
                a=k*stride+i;b=a+1;c=b+stride;d=a+stride
                faces.append((a,b,c,d));faces.append((d+layer,c+layer,b+layer,a+layer))
        for i in range(n):
            for k in (0,nr-1):
                a=k*stride+i;b=a+1;faces.append((a,b,b+layer,a+layer))
        for k in range(nr-1):
            for i in (0,n):
                a=k*stride+i;b=a+stride;faces.append((a,b,b+layer,a+layer))
        mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
        bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
        obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
        return attach(obj,mat)
    # Open-faced medieval helm / martial headpiece. Brow is above eye line 1.733.
    crown=[(1.766,0,.012,.129*w,.128),(1.804,0,.015,.134*w,.132),
           (1.856,0,.015,.117*w,.112),(1.899,0,.016,.080*w,.078),
           (1.925 if hunter else 1.918,0,.018,.027,.027)]
    patch('Helm_Crown',crown,-math.pi+.025,math.pi-.025,plate,n=64)
    patch('Helm_Brow',[(1.759,0,.012,.134*w,.135),(1.775,0,.012,.138*w,.137)],-1.40,1.40,edge,n=48)
    patch('Helm_NeckGuard',[(1.665,0,.020,.117*w,.118),(1.723,0,.019,.132*w,.13),(1.762,0,.018,.133*w,.132)],1.38,4.88,plate,n=48)
    for sign,side in [(-1,'L'),(1,'R')]:
        patch('Helm_Cheek_'+side,[(1.675,0,.014,.113*w,.123),(1.709,0,.014,.127*w,.133),(1.747,0,.014,.135*w,.137)],sign*1.00-.22,sign*1.00+.22,edge,n=18)
        for j in range(3):
            theta=sign*(.57+j*.22)
            rivet(f'Helm_Rivet_{side}_{j}',(.139*w*math.sin(theta),.012-.138*math.cos(theta),1.768),(.004,.004,.004))
    rivet('Helm_Crest',(0,-.126,1.799),(.018,.011,.027),edge)
    # Layered torso: steel breastplate for hunter, segmented martial cuirass for Murim.
    for i,(lo,hi,rx,ry) in enumerate([(1.30,1.46,.290,.224),(1.19,1.32,.261,.209),(1.08,1.21,.218,.184)]):
        rings=[(lo,0,.004,rx*w*.95,ry*mass*.95),((lo+hi)/2,0,.004,rx*w,ry*mass),(hi,0,.006,rx*w*.94,ry*mass*.95)]
        patch(f'Armor_Chest_{i}',rings,-1.40,1.40,plate,n=64)
        patch(f'Armor_Back_{i}',[(z,x,y,r,depth*.97) for z,x,y,r,depth in rings],1.63,4.65,plate,n=48)
        patch(f'Armor_Edge_{i}',[(lo+.004,0,.004,rx*w*.96,ry*mass*.97),(lo+.017,0,.004,rx*w*.98,ry*mass*.99)],-1.40,1.40,edge,n=48)
        for side in (-1,1):
            for j in range(4):
                theta=side*(.34+j*.27)
                rivet(f'Armor_ChestRivet_{i}_{side}_{j}',(rx*w*math.sin(theta),.004-ry*mass*math.cos(theta), (lo+hi)/2),(.004,.005,.004))
    for s,side in [(-1,'L'),(1,'R')]:
        # Overlapping shoulder lames, bracers and greaves remain separate for future rig.
        for i in range(3):
            x=s*(.234+.032*i)*w;z=1.43-.052*i
            patch(f'Armor_Pauldron_{side}_{i}',[(z-.04,x,0,.127*mass,.141*mass),(z,x,0,.133*mass,.145*mass),(z+.045,x,0,.087*mass,.095*mass)],-1.58,1.58,plate,n=36)
        patch('Armor_Bracer_'+side,[(1.00,s*.447*w,-.009,.060*mass,.062*mass),(1.085,s*.407*w,0,.085*mass,.095*mass),(1.145,s*.378*w,0,.090*mass,.099*mass)],-1.57,1.57,plate,n=40)
        patch('Armor_BracerRim_'+side,[(1.005,s*.444*w,-.008,.063*mass,.065*mass),(1.025,s*.435*w,-.006,.068*mass,.070*mass)],-1.62,1.62,edge,n=28)
        patch('Armor_Greave_'+side,[(.33,s*.105*w,.01,.103*mass,.110*mass),(.43,s*.106*w,-.005,.092*mass,.101*mass),(.53,s*.107*w,-.010,.095*mass,.101*mass)],-1.45,1.45,plate,n=36)
        rivet('Armor_Knee_'+side,(s*.107*w,-.113*mass,.53),(.075*mass,.024,.049),edge)
        patch('Armor_Hip_'+side,[(.81,s*.14*w,.009,.117*w,.164*mass),(.90,s*.125*w,.005,.121*w,.173*mass),(.99,s*.107*w,0,.102*w,.169*mass)],-1.38,1.38,plate,n=36)
    return parts

def weapon_cape_details(style):
    """Original martial saber / medieval sword and folded cape, static modular prototypes."""
    hunter=style=='cacador'
    w=1.10 if hunter else .97
    parts=[]
    def material(name,color,metal,rough):
        mat=bpy.data.materials.new(name);mat.diffuse_color=(*color,1);mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=(*color,1)
        shader.inputs['Metallic'].default_value=metal
        shader.inputs['Roughness'].default_value=rough
        return mat
    steel=material('Weapon forged steel',(.48,.51,.55),.85,.31)
    edge=material('Weapon fittings',(.25,.27,.29) if hunter else (.46,.24,.055),.78,.42)
    grip=material('Weapon leather wrap',(.055,.029,.016),0,.86)
    cloth=material('Cape navy wool' if hunter else 'Cape crimson silk',(.024,.036,.071) if hunter else (.18,.025,.026),0,.86 if hunter else .55)
    trim=material('Cape hem',(.10,.073,.035) if hunter else (.43,.20,.045),.25,.57)
    def attach(obj,mat):
        obj.data.materials.append(mat)
        for f in obj.data.polygons:f.use_smooth=True
        parts.append(obj);return obj
    def mesh_part(name,verts,faces,mat):
        mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
        bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
        obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
        return attach(obj,mat)
    handle=Vector((.482*w,-.060,.913))
    axis=Vector((.22,-.05,-1)).normalized()
    side=Vector((1,0,.22)).normalized()
    depth=axis.cross(side).normalized()
    def ring_solid(name,rings,mat,n=24):
        verts=[];faces=[]
        for z,r1,r2,shift in rings:
            c=handle+axis*z+side*shift
            for i in range(n):
                t=2*math.pi*i/n
                verts.append(tuple(c+side*(r1*math.cos(t))+depth*(r2*math.sin(t))))
        for k in range(len(rings)-1):
            for i in range(n):
                j=(i+1)%n;faces.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
        faces.append(tuple(reversed(range(n))))
        faces.append(tuple(range((len(rings)-1)*n,len(rings)*n)))
        return mesh_part(name,verts,faces,mat)
    ring_solid('Weapon_Grip',[(-.089,.019,.016,0),(-.06,.019,.016,0),(.06,.019,.016,0),(.087,.019,.016,0)],grip)
    for i in range(6):
        z=-.061+i*.023
        ring_solid(f'Weapon_GripBand_{i}',[(z,.020,.017,0),(z+.008,.020,.017,0)],edge,n=16)
    ring_solid('Weapon_Pommel',[(-.125,.014,.013,0),(-.107,.027,.020,0),(-.086,.020,.017,0)],edge)
    ring_solid('Weapon_Guard',[(.085,.095 if hunter else .061,.022,0),(.099,.100 if hunter else .066,.026,0),(.115,.080 if hunter else .054,.020,0)],edge)
    if hunter:
        ring_solid('Weapon_LongswordBlade',[(.116,.037,.009,0),(.18,.041,.009,0),(.53,.032,.007,0),(.73,.021,.005,0),(.79,.0015,.001,0)],steel,n=4)
    else:
        ring_solid('Weapon_MartialSaber',[(.116,.034,.008,0),(.22,.038,.008,.004),(.42,.042,.007,.027),(.62,.036,.006,.058),(.76,.0015,.001,.095)],steel,n=6)
    nx=64;nz=48
    verts=[];faces=[]
    for layer in (0,.006):
        for j in range(nz+1):
            t=j/nz
            half=(.195+.145*t)*w
            for i in range(nx+1):
                u=2*i/nx-1
                x=u*half
                z=1.455-(.99 if hunter else .86)*t+.035*u*u*t
                y=.245+.075*t+.027*math.cos(u*math.pi*5)*(.30+.70*t)+.022*u*u+layer
                verts.append((x,y,z))
    stride=nx+1;count=stride*(nz+1)
    for j in range(nz):
        for i in range(nx):
            a=j*stride+i;b=a+1;c=b+stride;d=a+stride
            faces.extend([(a,b,c,d),(d+count,c+count,b+count,a+count)])
    for j in (0,nz):
        for i in range(nx):
            a=j*stride+i;b=a+1;faces.append((a,b,b+count,a+count))
    for j in range(nz):
        for i in (0,nx):
            a=j*stride+i;b=a+stride;faces.append((a,b,b+count,a+count))
    cape=mesh_part('Cape_Draped',verts,faces,cloth)
    cape.data.materials.append(trim)
    for poly in cape.data.polygons:
        v=[cape.data.vertices[i].co for i in poly.vertices]
        if all(pt.z<(1.455-(.99 if hunter else .86)+.075) for pt in v):poly.material_index=1
    for s,side_name in [(-1,'L'),(1,'R')]:
        attach(ellipsoid('Cape_Clasp_'+side_name,(s*.195*w,.212,1.455),(.029,.015,.027),segments=20,rings=12),edge)
    return parts

def stats(obj):
    obj.data.calc_loop_triangles()
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bad=sum(not edge.is_manifold for edge in bm.edges)
    bm.free()
    return {'vertices':len(obj.data.vertices),'triangles':len(obj.data.loop_triangles),
            'non_manifold_edges':bad,'dimensions_m':[round(v,4) for v in obj.dimensions]}

def render(body, style, folder):
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=16
    scene.cycles.use_denoising=True
    scene.render.resolution_x=720
    scene.render.resolution_y=900
    scene.render.resolution_percentage=100
    if scene.world is None:
        scene.world=bpy.data.worlds.new('Studio World')
    scene.world.color=(.12,.12,.12)
    for name,pos,power,size in [('Key',(3,-4,4),500,3),('Fill',(-3,-2,2.4),260,3),('Rim',(1,3,3),450,2)]:
        bpy.ops.object.light_add(type='AREA',location=pos)
        light=bpy.context.object
        light.name=name
        light.data.energy=power
        light.data.shape='DISK'
        light.data.size=size
        light.rotation_euler=(Vector((0,0,1.1))-light.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add()
    camera=bpy.context.object
    scene.camera=camera
    camera.data.type='ORTHO'
    camera.data.ortho_scale=2.12
    for obj in scene.objects:
        if obj.name.startswith('Hair_'):obj.hide_render=True
    for label,pos in [('front',(0,-5,.95)),('three-quarter',(3,-4,.95)),('back',(0,5,.95))]:
        camera.location=pos
        camera.rotation_euler=(Vector((0,0,.94))-camera.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(folder/(style+'-'+label+'.png'))
        bpy.ops.render.render(write_still=True)
    for obj in scene.objects:
        if obj.name.startswith(('Helm_','Armor_','Weapon_','Cape_')):obj.hide_render=True
        if obj.name.startswith('Hair_'):obj.hide_render=False
    camera.data.ortho_scale=.90
    camera.location=(0,-2,1.22)
    camera.rotation_euler=(Vector((0,0,1.22))-camera.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(folder/(style+'-garment.png'))
    bpy.ops.render.render(write_still=True)
    camera.data.ortho_scale=.34
    camera.location=(0,-1.5,1.72)
    camera.rotation_euler=(Vector((0,0,1.72))-camera.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(folder/(style+'-face.png'))
    bpy.ops.render.render(write_still=True)
    camera.location=(.85,-1.5,1.72)
    camera.rotation_euler=(Vector((0,0,1.72))-camera.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(folder/(style+'-face-three-quarter.png'))
    bpy.ops.render.render(write_still=True)
    # Additional hand close-up for reviewing articulation and the silhouette.
    camera.data.ortho_scale=.29
    hand_x=.482*(1.10 if style=='cacador' else .97)
    camera.location=(hand_x,-1.5,.89)
    camera.rotation_euler=(Vector((hand_x,0,.89))-camera.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(folder/(style+'-hand.png'))
    bpy.ops.render.render(write_still=True)
    camera.data.ortho_scale=.70
    target=Vector((0,0,1.64))
    for label,pos in [('hair-profile',(1.5,0,1.64)),('hair-back',(0,1.5,1.64))]:
        camera.location=pos
        camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(folder/(style+'-'+label+'.png'))
        bpy.ops.render.render(write_still=True)

reports=[]
for style in STYLES:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    folder=OUT/style
    folder.mkdir(exist_ok=True)
    if MODE=='render':
        bpy.ops.import_scene.gltf(filepath=str(folder/(style+'-desktop.glb')))
        body=next(obj for obj in bpy.context.scene.objects if obj.type=='MESH')
        render(body,style,folder)
        continue
    body=add_body(style)
    source=stats(body)
    assert source['triangles']>=300000, source
    assert source['non_manifold_edges']==0, source
    assert 1.75<source['dimensions_m'][2]<2.0, source
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/(style+'-sculpt.blend')),compress=True)
    # An isolated desktop geometry candidate, not production-ready: no skin, UV or equipment.
    desktop=body.copy()
    desktop.data=body.data.copy()
    bpy.context.collection.objects.link(desktop)
    desktop.name=style+'_desktop_blockout'
    body.hide_render=True
    body.hide_set(True)
    activate(desktop)
    dec=desktop.modifiers.new('Desktop geometry budget','DECIMATE')
    dec.ratio=min(1.0,200000/source['triangles'])
    bpy.ops.object.modifier_apply(modifier=dec.name)
    for face in desktop.data.polygons: face.use_smooth=True
    reduced=stats(desktop)
    assert 199000<=reduced['triangles']<=200000, reduced
    assert reduced['non_manifold_edges']==0, reduced
    facial=face_details(style,desktop.data.materials[0],desktop)
    hair=hair_details(style)
    clothing=clothing_details(style)
    armor=armor_details(style)
    armor_triangles=sum(stats(obj)['triangles'] for obj in armor)
    assert armor_triangles<=40000,armor_triangles
    gear=weapon_cape_details(style)
    gear_triangles=sum(stats(obj)['triangles'] for obj in gear)
    assert gear_triangles<=20000,gear_triangles
    details=facial+hair+clothing+armor+gear
    detail_stats=[stats(obj) for obj in details]
    assert all(d['non_manifold_edges']==0 for d in detail_stats),detail_stats
    detail_triangles=sum(d['triangles'] for d in detail_stats)
    assert detail_triangles<=150000,detail_triangles
    total_triangles=reduced['triangles']+detail_triangles
    assert total_triangles<=350000,total_triangles
    activate(desktop)
    for obj in details: obj.select_set(True)
    path=folder/(style+'-desktop.glb')
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_materials='EXPORT',export_morph=True)
    assert path.stat().st_size<=20000000, path.stat().st_size
    # Separate equipment assets for the future socket integration, no inventory mutation.
    for prefix,slot in [('Helm_','helmet'),('Armor_','armor'),('Weapon_','weapon'),('Cape_','cape')]:
        bpy.ops.object.select_all(action='DESELECT')
        selected=[obj for obj in armor+gear if obj.name.startswith(prefix)]
        for obj in selected:obj.select_set(True)
        bpy.context.view_layer.objects.active=selected[0]
        bpy.ops.export_scene.gltf(filepath=str(folder/(style+'-'+slot+'.glb')),export_format='GLB',use_selection=True,export_materials='EXPORT')
    rig,rig_report=rig_avatar(style,desktop,facial,hair,clothing,armor,gear)
    activate(rig)
    for obj in [desktop]+details: obj.select_set(True)
    rig_path=folder/(style+'-rigged.glb')
    bpy.ops.export_scene.gltf(filepath=str(rig_path),export_format='GLB',use_selection=True,export_materials='EXPORT',export_morph=True,export_skins=True)
    assert rig_path.stat().st_size<=20000000,rig_path.stat().st_size
    rig_report['glb_bytes']=rig_path.stat().st_size
    (folder/'rig-report.json').write_text(json.dumps(rig_report,indent=2),encoding='utf-8')
    result={'rig':rig_report,'style':style,'source':source,'desktop':reduced,'glb_bytes':path.stat().st_size,
            'total_triangles':total_triangles,'body_triangle_budget':200000,'detail_triangles':detail_triangles,'detail_triangle_budget':150000,'triangle_budget':350000,'remaining_detail_triangles':150000-detail_triangles,'facial_parts':len(facial),'beard_parts':sum(obj.name.startswith('Beard_') for obj in facial),'skin_material':desktop.data.materials[0].name,'hair_parts':len(hair),'hair_triangles':sum(stats(obj)['triangles'] for obj in hair),'clothing_parts':len(clothing),'clothing_triangles':sum(stats(obj)['triangles'] for obj in clothing),'armor_parts':len(armor),'armor_triangles':armor_triangles,'weapon_cape_triangles':gear_triangles,'weapon_parts':sum(obj.name.startswith('Weapon_') for obj in gear),'cape_parts':sum(obj.name.startswith('Cape_') for obj in gear),'helmet_parts':sum(obj.name.startswith('Helm_') for obj in armor),'expressions':['Blink','Focus','Smile'],
            'stage':'procedural anatomy, face, hair, garments and modular equipment and prototype skin; no final artistic approval or baked textures'}
    reports.append(result)
    (folder/'metrics.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
    print('AVATAR_V3_ANATOMY',json.dumps(result),flush=True)
    generate_lods(style,folder,rig,[desktop]+details)
if MODE=='generate':
    (OUT/'metrics.json').write_text(json.dumps(reports,indent=2),encoding='utf-8')
