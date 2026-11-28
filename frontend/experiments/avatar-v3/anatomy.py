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
    e('Jaw',(0,-.025,1.663),(.081*width if hunter else .075*width,.079,.086))
    e('Chin',(0,-.060,1.625),(.049 if hunter else .043,.054,.042))
    e('MuzzlePlane',(0,-.071,1.653),(.047,.040,.035))
    e('NasalBridge',(0,-.090,1.716),(.022,.034,.051 if hunter else .047))
    e('NasalTip',(0,-.116,1.686),(.023,.024,.022))
    for s in (-1,1):
        def q(x,y,z): return (s*x,y,z)
        e('Ear',q(.100*width,.004,1.716),(.020,.027,.045))
        e('BrowPlane',q(.046,-.083,1.753),(.048,.031,.020))
        e('CheekPlane',q(.056,-.064,1.691),(.037,.047,.038))
        if hunter:
            e('JawAngle',q(.059,-.018,1.642),(.037,.057,.049))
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
        # Four individually shaped, separated fingertips; thumbs face inward.
        for i,length in enumerate((.061,.075,.070,.055)):
            x=(.450+.021*i)*width
            a=q(x,-.017,.890)
            b=q(x+.013*width,-.023,.890-length)
            m('Finger',a,b,.010,.012,1.27)
            e('Fingertip',b,(.0095,.011,.012))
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

def face_details(style, skin):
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
    lips=material('Lip clay',(.185,.075,.058) if hunter else (.26,.125,.105),.65)
    beard=material('Mercenary beard',(.023,.014,.012),.83) if hunter else None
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
        y=-.096
        eye=part('Eye_'+side,(x,y,z),(.024,.018,.013),white)
        color=part('Iris_'+side,(x,-.113,z),(.0085,.0035,.009),iris)
        pupil=part('Pupil_'+side,(x,-.116,z),(.0038,.002,.0048),dark)
        lid=ring('Eyelid_'+side,(x,-.110,z),.024,.013,.0022,skin,sign*.002)
        for obj in (eye,color,pupil,lid):
            shape(obj,'Blink',lambda v:(v.x,v.y,v.z*.09))
            shape(obj,'Focus',lambda v:(v.x,v.y,v.z*.63))
        brow=attach(ellipsoid('Brow_'+side,(x,-.113,1.756),(.024,.004,.0052 if hunter else .0038),
                    Vector((0,1,0)).rotation_difference(Vector((0,1,0))),segments=32,rings=20),dark)
        shape(brow,'Focus',lambda v:(v.x,v.y,v.z+sign*v.x*.22-.003))
    mouth=part('LowerLip',(0,-.111,1.646),(.026,.006,.0046),lips)
    upper=part('UpperLip',(0,-.112,1.654),(.025,.005,.0038),lips)
    for obj in (mouth,upper):
        shape(obj,'Smile',lambda v:(v.x*1.08,v.y,v.z+.006*(abs(v.x)/.026)**2))
    if hunter:
        # Close-cropped beard: separate low-relief volumes along jaw and chin.
        # Preserve mouth clearance and retain the existing Smile morph.
        def beard_piece(name,center,radii):
            return attach(ellipsoid(name,center,radii,segments=20,rings=12),beard)
        beard_piece('Beard_Chin',(0,-.102,1.621),(.043,.017,.021))
        for s,side in [(-1,'L'),(1,'R')]:
            beard_piece('Beard_Jaw_'+side,(s*.047,-.079,1.629),(.030,.018,.022))
            beard_piece('Beard_Side_'+side,(s*.072,-.052,1.658),(.016,.026,.037))
            beard_piece('Beard_Moustache_'+side,(s*.016,-.113,1.664),(.014,.006,.004))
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
    sheen=material('Hair lock',(.043,.044,.064) if hunter else (.066,.037,.028))
    def attach(obj,mat):
        obj.data.materials.append(mat)
        for f in obj.data.polygons:f.use_smooth=True
        parts.append(obj)
        return obj
    # Cap follows the upper cranium. A closed, flattened lower surface avoids open hair cards.
    attach(ellipsoid('Hair_Crown',(0,.017,1.801),(.105*width,.107,.058 if hunter else .065),segments=40,rings=24),base)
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
                verts.append(tuple(point+axis*(r*.70*math.cos(t))+other*(r*math.sin(t))))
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
        t=2*math.pi*i/9
        x=.065*width*math.cos(t);y=.060*math.sin(t)
        if hunter:
            # Close cropped textured crown swept back, no tall fantasy spikes.
            lock(f'Hair_Sweep_{i:02}',[(x,y-.021,1.829),(x+.005,y+.012,1.863),(x+.010,y+.049,1.843)], [.022,.015,.002],sheen if i%3==0 else base)
        else:
            lock(f'Hair_Sweep_{i:02}',[(x,y,1.819),(x*.70,.047,1.872),(x*.20,.100,1.830)], [.023,.021,.002],sheen if i%3==0 else base)
    for sign,side in [(-1,'L'),(1,'R')]:
        for i in range(4):
            x=sign*(.079+.006*i)*width
            if hunter:
                points=[(x,.006+i*.011,1.816),(x*1.04,.015+i*.010,1.779),(x*.94,.035+i*.010,1.754+i*.004)]
            else:
                points=[(x,.020+i*.014,1.820),(x*1.10,.040+i*.012,1.725),(x*.90,.081+i*.014,1.615-i*.013),(x*.65,.115+i*.010,1.510-i*.012)]
            lock(f'Hair_Side_{side}_{i:02}',points,[.019,.018,.002] if hunter else [.021,.020,.015,.002],sheen if i%2==0 else base)
        for i in range(3):
            # Forehead locks stop above the eye line.
            points=[(sign*.025*width,-.065,1.819),(sign*(.039+.010*i)*width,-.064,1.842),(sign*(.073+.004*i)*width,-.023,1.835)] if hunter else [(sign*.025*width,-.047,1.847),(sign*(.039+.010*i)*width,-.088,1.809),(sign*(.073+.004*i)*width,-.093,1.772+i*.004)]
            lock(f'Hair_Fringe_{side}_{i:02}',points,[.018,.014,.0017] if hunter else [.021,.016,.0017],sheen if i==0 else base)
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
        (1.23,0,0,.218*w,.167*m),(1.34,0,.006,.254*w,.182*m),
        (1.43,0,.006,.255*w,.168*m),(1.49,0,.006,.205*w,.139*m),
        (1.56,0,.006,.095*m,.096*m)],cloth,folds=14 if hunter else 8,amp=.032 if hunter else .021)
    shell('Cloth_Belt',[(.99,0,0,.193*w,.164*m),(1.035,0,0,.193*w,.163*m)],trim,folds=0,n=48)
    solid('Cloth_BeltClasp',(0,-.17*m,1.012),(.033,.013,.025),metal)
    for s,side in [(-1,'L'),(1,'R')]:
        # Long sleeves and trousers follow the original A-pose centres.
        shell('Cloth_Sleeve_'+side,[
            (.96,s*.465*w,-.012,.044*m,.045*m),(1.00,s*.445*w,-.010,.055*m,.055*m),
            (1.10,s*.397*w,0,.067*m,.066*m),(1.17,s*.365*w,0,.071*m,.072*m),
            (1.29,s*.30*w,0,.082*m,.080*m),(1.39,s*.245*w,0,.105*m,.106*m),
            (1.46,s*.222*w,0,.105*m,.107*m)],cloth,folds=9,amp=.035,n=48)
        shell('Cloth_Cuff_'+side,[(.96,s*.465*w,-.012,.049*m,.050*m),(1.005,s*.443*w,-.009,.059*m,.060*m)],trim,n=40)
        shell('Cloth_Trouser_'+side,[
            (.20,s*.105*w,.01,.063*m,.065*m),(.32,s*.105*w,.013,.093*m,.094*m),
            (.49,s*.107*w,-.012,.082*m,.089*m),(.59,s*.104*w,-.021,.108*m,.112*m),
            (.76,s*.101*w,-.006,.115*m,.125*m),(.94,s*.098*w,.016,.128*m,.150*m)],inner,folds=8,amp=.028,n=48)
        shell('Cloth_BootShaft_'+side,[
            (.045,s*.105*w,-.052,.071,.128),(.10,s*.105*w,-.029,.071,.102),
            (.16,s*.105*w,.012,.060,.065),(.25,s*.105*w,.022,.076*m,.092*m),
            (.34,s*.105*w,.027,.095*m,.104*m)],boot,folds=5,amp=.022,n=48)
        solid('Cloth_BootToe_'+side,(s*.105*w,-.095,.053),(.067,.108,.049),boot)
        shell('Cloth_BootCuff_'+side,[(.31,s*.105*w,.027,.098*m,.107*m),(.35,s*.105*w,.027,.099*m,.107*m)],trim,n=40)
        if hunter:
            # Raised quilting rows on the front of a padded gambeson.
            for i in range(4):
                x=s*(.035+i*.045)*w
                front=-.181*m*math.sqrt(max(.25,1-(x/(.257*w))**2))
                seam(f'Cloth_Quilt_{side}_{i}',(x,front,1.30),(x*.90,front*.87,1.075),.006,.008,trim if i==3 else cloth)
            solid('Cloth_Pouch_'+side,(s*.16*w,-.12*m,.965),(.048,.033,.071),trim)
            solid('Cloth_PouchStud_'+side,(s*.16*w,-.154*m,.983),(.011,.006,.009),metal)
        else:
            # Crossed robe lapels and flowing split outer skirts.
            seam('Cloth_Lapel_'+side,(s*.083,-.098,1.51),(-s*.120,-.149,1.05),.025,.017,inner)
            seam('Cloth_LapelTrim_'+side,(s*.075,-.110,1.50),(-s*.112,-.166,1.052),.008,.009,trim)
            shell('Cloth_RobeSkirt_'+side,[
                (.49,s*.145*w,.02,.148*w,.138*m),(.62,s*.139*w,.01,.135*w,.145*m),
                (.78,s*.126*w,.006,.116*w,.151*m),(.98,s*.103*w,0,.102*w,.157*m)],cloth,folds=10,amp=.055,n=48)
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
    for label,pos in [('front',(0,-5,.95)),('three-quarter',(3,-4,.95)),('back',(0,5,.95))]:
        camera.location=pos
        camera.rotation_euler=(Vector((0,0,.94))-camera.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(folder/(style+'-'+label+'.png'))
        bpy.ops.render.render(write_still=True)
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
    facial=face_details(style,desktop.data.materials[0])
    hair=hair_details(style)
    clothing=clothing_details(style)
    details=facial+hair+clothing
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
    result={'style':style,'source':source,'desktop':reduced,'glb_bytes':path.stat().st_size,
            'total_triangles':total_triangles,'body_triangle_budget':200000,'detail_triangles':detail_triangles,'detail_triangle_budget':150000,'triangle_budget':350000,'remaining_detail_triangles':150000-detail_triangles,'facial_parts':len(facial),'beard_parts':sum(obj.name.startswith('Beard_') for obj in facial),'skin_material':desktop.data.materials[0].name,'hair_parts':len(hair),'hair_triangles':sum(stats(obj)['triangles'] for obj in hair),'clothing_parts':len(clothing),'clothing_triangles':sum(stats(obj)['triangles'] for obj in clothing),'expressions':['Blink','Focus','Smile'],
            'stage':'procedural anatomy, face, hair and base garments; no final artistic approval, rig or baked textures'}
    reports.append(result)
    (folder/'metrics.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
    print('AVATAR_V3_ANATOMY',json.dumps(result),flush=True)
if MODE=='generate':
    (OUT/'metrics.json').write_text(json.dumps(reports,indent=2),encoding='utf-8')
