import * as THREE from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { createSurfaceLibrary, surfaceKind, withSurfaceUV, type SurfaceKind } from './avatar-v3-materials'
import { maskSkinnedBody } from './avatar-v3-skin-mask'
import type { ArsenalV3Item } from '../components/arsenal-v3'

export type StyleV3 = 'murim'|'cacador'
export const FAMILY_KEYS = {
  "elmo": [
    "faixa",
    "chapeu",
    "capuz",
    "mascara",
    "tiara",
    "coroa",
    "visor",
    "nasal",
    "aberto",
    "cerco",
    "chifrudo",
    "elmo"
  ],
  "peitoral": [
    "dobok",
    "tunica",
    "robe",
    "manto",
    "gambeson",
    "couro",
    "colete",
    "malha",
    "brigandina",
    "laminado",
    "couraca",
    "placa"
  ],
  "calca": [
    "linho",
    "algodao",
    "la",
    "couro",
    "acolchoada",
    "malha",
    "laminada",
    "placas",
    "marcial",
    "patrulha",
    "cultivo",
    "elite"
  ],
  "botas": [
    "linho",
    "palha",
    "couro",
    "la",
    "patrulha",
    "malha",
    "placas",
    "marcial",
    "viagem",
    "guerra",
    "cultivo",
    "elite"
  ],
  "arma": [
    "espada",
    "sabre",
    "adaga",
    "lanca",
    "bastao",
    "cajado",
    "leque",
    "machado",
    "martelo",
    "maca",
    "montante",
    "duplas"
  ]
} as const
const palettes = {murim:'#74352f',cacador:'#304864',universal:'#554534'}
const trimPalettes={murim:'#c09954',cacador:'#8e9dae',universal:'#ab9668'}
const rarity = {comum:'#adb5bd',incomum:'#4f9a69',raro:'#548ed8',epico:'#a674d2',lendario:'#d5ae55',mitico:'#c15b64',divino:'#7bd1cf'}
const heavy = new Set(['malha','brigandina','laminado','couraca','placa','laminada','placas','elite','guerra'])
export function familyOf(item: ArsenalV3Item) {
  if (item.slot==='cosmetico_capa') return 'capa'
  const prefix='v3_family_'+item.slot+'_'
  const key=item.familyId?.startsWith(prefix)?item.familyId.slice(prefix.length):''
  if (!(FAMILY_KEYS[item.slot] as readonly string[]).includes(key)) throw new Error('Família V3 inválida: '+item.id)
  return key
}
const hash=(id:string)=>[...id].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,17)
export function equipmentColor(item:ArsenalV3Item,surface:SurfaceKind|null,trim=false){
  // Acquisition track controls the accent, regardless of the avatar wearing it.
  // Common gear does not get desaturated by its UI rarity swatch.
  const color=new THREE.Color(trim?trimPalettes[item.track]:palettes[item.track])
  if(surface==='leather'||surface==='wood')color.multiplyScalar(.55)
  if(surface==='metal'&&!trim)color.lerp(new THREE.Color('#818994'),.65)
  if(item.rarity!=='comum')color.lerp(new THREE.Color(rarity[item.rarity]),trim?.45:.12)
  return color.multiplyScalar(.90+(hash(item.id)%5)*.04)
}
export function triangles(mesh:THREE.Mesh) {
  return (mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3
}
type Assembly = { exposedSkinRegions:{head:number;leftHand:number;rightHand:number};maskedSkinTriangles:number;surfaceKinds:SurfaceKind[];textureBytes:number;uvFallbacks:number;scene:THREE.Group; triangles:number; visibleTriangles:number; equipment:Record<string,string>; families:Record<string,string>; dispose:()=>void }

// The shared high-poly sculpt remains original. The family variants below are procedural
// prototype attachments, not final hand-sculpted meshes or certified collision-free armor.
export function assembleV3(source:THREE.Group, style:StyleV3, selected:readonly ArsenalV3Item[]):Assembly {
  const scene=clone(source) as THREE.Group
  const bySlot=new Map(selected.map(item=>[item.slot,item]))
  const families=Object.fromEntries(selected.map(item=>[item.slot,familyOf(item)]))
  const equipment=Object.fromEntries(selected.map(item=>[item.slot,item.id]))
  const materials=new Set<THREE.Material>()
  const geometries=new Set<THREE.BufferGeometry>()
  const surfaces=createSurfaceLibrary()
  const uvCache=new Map<THREE.BufferGeometry,THREE.BufferGeometry>()
  let uvFallbacks=0
  const ensureUV=(object:THREE.Mesh)=>{
    const original=object.geometry
    let ready=uvCache.get(original)
    if(!ready){ready=withSurfaceUV(original);uvCache.set(original,ready);if(ready!==original){geometries.add(ready);uvFallbacks++}}
    object.geometry=ready
  }
  const material=(item:ArsenalV3Item,metal=false,trim=false)=>{
    const family=familyOf(item)
    const kind:SurfaceKind=!trim&&['bastao','cajado'].includes(family)?'wood':metal?'metal':['couro','capuz'].includes(family)||item.slot==='botas'?'leather':'fabric'
    const m=new THREE.MeshStandardMaterial({color:equipmentColor(item,kind,trim),metalness:kind==='metal'?.65:0,roughness:kind==='metal'?.36:.82})
    surfaces.apply(m,kind)
    materials.add(m);return m
  }
  const itemFor=(name:string)=>{
    if(name.startsWith('Helm_'))return bySlot.get('elmo')
    if(/^Armor_(Hip|Knee)/.test(name)||name.startsWith('Cloth_Trouser'))return bySlot.get('calca')
    if(name.startsWith('Armor_Greave')||name.startsWith('Cloth_Boot'))return bySlot.get('botas')
    if(name.startsWith('Armor_')||name.startsWith('Cloth_'))return bySlot.get('peitoral')
    if(name.startsWith('Cape_'))return bySlot.get('cosmetico_capa')
    return undefined
  }
  const width=style==='cacador'?1.10:.97
  const mass=style==='cacador'?1.12:.95
  // Match the procedural hand and garment proportions in anatomy.py.
  const grip=(group:THREE.Group,side:'R'|'L')=>{
    const sign=side==='R'?1:-1
    group.userData.hand=side
    group.position.set(sign*.482*width,.89,.039)
    group.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(sign*.22,-1,.05).normalize())
  }
  let maskedSkinTriangles=0
  let exposedSkinRegions={head:0,leftHand:0,rightHand:0}
  scene.updateMatrixWorld(true)
  const shellFamilies=new Set(['capuz','nasal','aberto','cerco','chifrudo','elmo'])
  scene.traverse(object=>{
    if(!(object instanceof THREE.Mesh))return
    const name=object.name,item=itemFor(name)
    if(name.includes('_desktop_blockout')&&object instanceof THREE.SkinnedMesh){
      const masked=maskSkinnedBody(object,width)
      if(masked){object.geometry=masked.geometry;geometries.add(masked.geometry);maskedSkinTriangles+=masked.removed;exposedSkinRegions=masked.regions}
    }
    if(name.startsWith('Helm_'))object.visible=Boolean(item&&shellFamilies.has(familyOf(item)))
    else if(name.startsWith('Hair_'))object.visible=!shellFamilies.has(families.elmo??'')
    else if(name.startsWith('Armor_'))object.visible=Boolean(item&&heavy.has(familyOf(item)))
    else if(name.startsWith('Weapon_'))object.visible=false
    else if(name.startsWith('Cape_'))object.visible=Boolean(item)
    if(object.visible) {
      const replace=(m:THREE.Material)=>{
        if(!(m instanceof THREE.MeshStandardMaterial))return m
        const kind=surfaceKind(name,m)
        if(!kind&&!item)return m
        const clone=m.clone()
        const hood=name.startsWith('Helm_')&&families.elmo==='capuz'
        if(hood){clone.metalness=0;clone.roughness=.95}
        const surface=hood?'leather':kind
        if(item){
          const trim=/trim|clasp|stud|rivet|rim|edge|cuff|belt|hem/i.test(name+' '+m.name)
          clone.color.lerp(equipmentColor(item,surface,trim),trim?.42:.32)
        }
        if(surface){surfaces.apply(clone,surface);ensureUV(object)}
        materials.add(clone);return clone
      }
      object.material=Array.isArray(object.material)?object.material.map(replace):replace(object.material)
    }
  })
  const extra=new THREE.Group();extra.name='V3_Family_Attachments';scene.add(extra)
  function mesh(parent:THREE.Group,g:THREE.BufferGeometry,m:THREE.Material,x=0,y=0,z=0) {
    geometries.add(g);const o=new THREE.Mesh(g,m);o.userData.itemId=parent.userData.itemId;o.userData.slot=parent.userData.slot;o.position.set(x,y,z);parent.add(o);return o
  }
  const torus=(parent:THREE.Group,r:number,t:number,m:THREE.Material,x:number,y:number,z:number)=>{
    const o=mesh(parent,new THREE.TorusGeometry(r,t,8,32),m,x,y,z);o.rotation.x=Math.PI/2;return o
  }
  const box=(parent:THREE.Group,w:number,h:number,d:number,m:THREE.Material,x=0,y=0,z=0)=>mesh(parent,new THREE.BoxGeometry(w,h,d),m,x,y,z)
  const rod=(parent:THREE.Group,r1:number,r2:number,h:number,m:THREE.Material,y:number)=>mesh(parent,new THREE.CylinderGeometry(r1,r2,h,12),m,0,y,0)
  const gem=(parent:THREE.Group,r:number,m:THREE.Material,x:number,y:number,z:number)=>mesh(parent,new THREE.IcosahedronGeometry(r,1),m,x,y,z)
  function blade(parent:THREE.Group,length:number,width:number,curve:number,m:THREE.Material,y=.14){
    const shape=new THREE.Shape();shape.moveTo(-width,0);shape.lineTo(width,0)
    shape.quadraticCurveTo(curve+width,length*.7,curve,length)
    shape.quadraticCurveTo(curve-width,length*.7,-width,0);shape.closePath()
    return mesh(parent,new THREE.ExtrudeGeometry(shape,{depth:.012,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1,steps:1,curveSegments:12}),m,0,y,-.006)
  }
  for(const item of selected){
    const family=familyOf(item),group=new THREE.Group()
    group.name='V3_Item_'+item.id;group.userData={itemId:item.id,family,slot:item.slot};extra.add(group)
    const main=material(item,heavy.has(family)||item.slot==='arma'||item.slot==='elmo'&&shellFamilies.has(family))
    const trim=material(item,true,true),detail=hash(item.id)%5
    if(item.slot==='elmo'){
      const r=.126*width
      if(family==='chapeu'){
        rod(group,.04,r*1.8,.075,main,1.83);torus(group,r*1.65,.009,trim,0,1.795,0)
      }else if(['faixa','tiara','coroa'].includes(family)){
        torus(group,r,.009+detail*.001,main,0,1.765,0)
        if(family!=='faixa')for(let i=-2;i<=2;i++)gem(group,.012+(i===0?.01:0),trim,i*.04,1.795,.104)
        if(family==='coroa')for(let i=-2;i<=2;i++)mesh(group,new THREE.ConeGeometry(.014,.052,5),trim,i*.04,1.825,.10)
      }else if(family==='mascara'||family==='visor'){
        // Nose tip extends to about .14 m in front of the face. Give the
        // lower mask clearance; keep the visor above the eye line.
        const front=family==='mascara'?.153:.134
        box(group,.18*width,family==='mascara'?.048:.022,.016,main,0,family==='mascara'?1.705:1.762,front)
        box(group,.12*width,.008,.02,trim,0,family==='mascara'?1.695:1.765,front+.010)
      }else if(family==='chifrudo'){
        for(const side of [-1,1]){const horn=mesh(group,new THREE.ConeGeometry(.024,.10,12),trim,side*.115*width,1.85,0);horn.rotation.z=-side*.35}
      }else if(family==='nasal')box(group,.022,.083,.018,trim,0,1.738,.134)
      else if(family==='cerco')for(const side of [-1,1])box(group,.022,.09,.06,trim,side*.128*width,1.72,0)
      else torus(group,r,.005+detail*.001,trim,0,1.79,0)
    }else if(item.slot==='peitoral'){
      if(['dobok','robe','manto','tunica'].includes(family)){
        const sash=box(group,.26*width,.025+detail*.003,.016,trim,0,1.04,.19*mass);sash.rotation.z=.06
        sash.userData.waist=true
      }else{
        const front=(heavy.has(family)?.225:.205)*mass+.012
        const motif=gem(group,.025+detail*.002,trim,0,1.27,front);motif.scale.set(1,1.3,.35)
        if(['brigandina','malha','laminado'].includes(family))for(let i=0;i<4;i++)for(const side of [-1,1]){
          const x=(.08+i*.015)*width
          const radius=(.218+i*.023)*width
          const depth=(.184+i*.014)*mass
          gem(group,.008,trim,side*x,1.18+i*.045,depth*Math.sqrt(1-(x/radius)**2)+.012)
        }
      }
    }else if(item.slot==='calca'||item.slot==='botas'){
      const leg=item.slot==='calca',index=(FAMILY_KEYS[item.slot] as readonly string[]).indexOf(family)
      for(const side of [-1,1]){
        const y=leg?.62:.21,r=(leg?.101:.076)*width
        if(heavy.has(family))box(group,(leg?.12:.09)*width,leg?.095:.075,.018,trim,side*.105*width,y,.096)
        else {torus(group,r,.004+detail*.0008,trim,side*.105*width,y,0)
          if(index%3===0)torus(group,r*.97,.004,main,side*.105*width,y-.03,0)}
      }
    }else if(item.slot==='arma'){
      grip(group,'R')
      rod(group,.017,.017,.18,main,0);rod(group,.023,.023,.025,trim,-.10)
      switch(family){
        case 'bastao':rod(group,.022,.021,.70,main,.34);break
        case 'cajado':rod(group,.018,.022,.66,main,.32);gem(group,.049,trim,0,.70,0);break
        case 'lanca':rod(group,.018,.020,.55,main,.27);blade(group,.21,.035,0,trim,.55);break
        case 'machado':rod(group,.018,.022,.45,main,.22);box(group,.18,.125,.055,trim,.058,.47);break
        case 'martelo':rod(group,.019,.021,.43,main,.21);box(group,.22,.14,.12,trim,0,.47);break
        case 'maca':rod(group,.020,.022,.40,main,.20);gem(group,.076,trim,0,.45,0);break
        case 'leque':for(let i=-3;i<=3;i++){const fan=box(group,.032,.27,.016,trim,i*.035,.23);fan.rotation.z=i*.20}break
        case 'duplas':{
          blade(group,.29,.028,.025,trim,.10)
          const left=new THREE.Group()
          left.name=group.name+'_L';left.userData={...group.userData}
          extra.add(left);grip(left,'L')
          rod(left,.017,.017,.18,main,0);rod(left,.023,.023,.025,trim,-.10)
          blade(left,.26,.027,-.03,trim,.10)
          break
        }
        default:{
          box(group,family==='montante'?.24:.16,.026,.035,trim,0,.10)
          blade(group,family==='adaga'?.28:family==='montante'?.65:.58,family==='montante'?.045:.032,family==='sabre'?.09:0,trim)
        }
      }
    }
  }
  // Attach generated parts to the cloned skeleton, preserving their rest transforms.
  scene.updateMatrixWorld(true)
  const bones=new Map<string,THREE.Bone>()
  scene.traverse(o=>{if(o instanceof THREE.Bone)bones.set(o.name,o)})
  for(const group of [...extra.children]){
    const slot=group.userData.slot
    if(slot==='arma')bones.get('RIG_Hand_'+group.userData.hand)?.attach(group)
    else if(slot==='elmo')bones.get('RIG_Head')?.attach(group)
    else if(slot==='peitoral'){
      for(const child of [...group.children]){
        const bone=child.userData.waist?(bones.get('RIG_Spine')??bones.get('RIG_Chest')):bones.get('RIG_Chest')
        bone?.attach(child)
      }
    }
    else if(slot==='calca'||slot==='botas'){
      for(const child of [...group.children]){
        const side=child.position.x>=0?'R':'L'
        bones.get('RIG_'+(slot==='calca'?'Thigh_':'Shin_')+side)?.attach(child)
      }
    }
  }
  let total=0,visible=0
  scene.traverse(o=>{if(o instanceof THREE.Mesh){const n=triangles(o);total+=n;if(o.visible)visible+=n}})
  if(total>350000){for(const g of geometries)g.dispose();for(const m of materials)m.dispose();surfaces.dispose();throw new Error('Orçamento V3 excedido')}
  return {scene,exposedSkinRegions,maskedSkinTriangles,triangles:total,visibleTriangles:visible,equipment,families,surfaceKinds:surfaces.kinds,textureBytes:surfaces.bytes,uvFallbacks,
    dispose:()=>{for(const g of geometries)g.dispose();for(const m of materials)m.dispose();surfaces.dispose()}}
}
