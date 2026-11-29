import * as THREE from 'three'
import type { StyleV3 } from './avatar-v3-visual'
import type { AvatarMotion } from './avatar-v3-pose'

export type EnergyQuality = 'off'|'low'|'high'
export const ENERGY_COLORS = {murim:'#e8b96b',cacador:'#65b6ff'} as const

// Small decorative, non-gameplay effect. No post-processing, shadow maps or external textures.
// A 32px radial sprite softens particle edges without adding any triangles.
export function createEnergySprite(){
  const n=32,data=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2))
    const alpha=Math.max(0,1-r)
    data.set([255,255,255,Math.round(255*alpha*alpha)],(y*n+x)*4)
  }
  const texture=new THREE.DataTexture(data,n,n,THREE.RGBAFormat)
  texture.magFilter=THREE.LinearFilter
  texture.minFilter=THREE.LinearFilter
  texture.needsUpdate=true
  return texture
}
export function createEnergyAura(style:StyleV3,quality:EnergyQuality){
  if(quality==='off')return null
  const group=new THREE.Group()
  group.name=style==='murim'?'V3_Qi':'V3_Mana'
  const high=quality==='high'
  const color=ENERGY_COLORS[style]
  const geometries:THREE.BufferGeometry[]=[]
  const materials:THREE.Material[]=[]
  const rings:THREE.Mesh<THREE.TorusGeometry,THREE.MeshBasicMaterial>[]=[]
  const opacity=high?.26:.15
  let triangles=0
  for(let i=0;i<(high?3:1);i++){
    const geo=new THREE.TorusGeometry(.32+i*.08,.006+i*.001,6,48)
    const mat=new THREE.MeshBasicMaterial({color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false})
    const ring=new THREE.Mesh(geo,mat)
    ring.position.y=.11+i*.19
    ring.rotation.x=Math.PI/2
    geometries.push(geo);materials.push(mat);rings.push(ring);group.add(ring)
    triangles+=(geo.index?.count??geo.attributes.position.count)/3
  }
  const count=high?64:24
  const coords=new Float32Array(count*3)
  const seeds=Array.from({length:count},(_,i)=>({phase:i*2.3999632297,height:(i*.61803398875)%1,radius:.29+((i*17)%19)/100}))
  const geo=new THREE.BufferGeometry()
  const attr=new THREE.BufferAttribute(coords,3)
  attr.setUsage(THREE.DynamicDrawUsage)
  geo.setAttribute('position',attr)
  const sprite=createEnergySprite()
  const mat=new THREE.PointsMaterial({color,map:sprite,size:high?.038:.029,transparent:true,opacity:high?.78:.52,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true})
  const points=new THREE.Points(geo,mat)
  points.frustumCulled=false
  group.add(points);geometries.push(geo);materials.push(mat)
  const update=(time:number,motion:AvatarMotion|null)=>{
    const t=motion&&Number.isFinite(time)?Math.max(0,time):0
    const strength=motion==='attack'?1+.25*Math.sin(Math.PI*Math.min(1,t/1.4)):motion==='cultivate'?1.16:1
    const pulse=1+.07*Math.sin(t*2.2)
    for(let i=0;i<rings.length;i++){
      rings[i].scale.setScalar(pulse*strength)
      rings[i].material.opacity=Math.min(.4,opacity*strength)
      rings[i].rotation.z=t*(i%2===0?.18:-.14)
    }
    seeds.forEach((seed,i)=>{
      const a=seed.phase+t*(style==='murim'?.25:-.2)
      const altitude=(seed.height+t*(style==='murim'?.09:.12))%1
      const orbit=style==='murim'?1-.18*altitude:1+.06*Math.sin(altitude*Math.PI*2)
      const r=seed.radius*strength*orbit
      coords[i*3]=Math.cos(a)*r
      coords[i*3+1]=.09+altitude*1.55
      coords[i*3+2]=Math.sin(a)*r
    })
    attr.needsUpdate=true
  }
  update(0,null)
  return {group,triangles,particles:count,update,dispose:()=>{for(const g of geometries)g.dispose();for(const m of materials)m.dispose();sprite.dispose()}}
}
