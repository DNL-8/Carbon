import * as THREE from 'three'

export type SurfaceKind = 'skin'|'hair'|'fabric'|'leather'|'metal'|'wood'
export const SURFACE_KINDS: readonly SurfaceKind[] = ['skin','hair','fabric','leather','metal','wood']
export const TEXTURE_SIZE=128
const TAU=Math.PI*2
const clamp=(x:number,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x))
const noise=(x:number,y:number,seed:number)=>{
  let h=Math.imul(x+1,374761393)^Math.imul(y+1,668265263)^Math.imul(seed+1,1274126177)
  h=Math.imul(h^(h>>>13),1274126177)
  return ((h^(h>>>16))>>>0)/4294967295
}
const profile:Record<SurfaceKind,{rough:number;normal:number;tint:number;repeat:number}>={
  skin:{rough:.92,normal:.12,tint:.035,repeat:3},
  hair:{rough:.88,normal:.28,tint:.10,repeat:2},
  fabric:{rough:.96,normal:.32,tint:.11,repeat:3},
  leather:{rough:.92,normal:.25,tint:.13,repeat:2},
  metal:{rough:.84,normal:.13,tint:.08,repeat:2},
  wood:{rough:.90,normal:.22,tint:.16,repeat:2},
}
export function surfaceKind(name:string,material:THREE.MeshStandardMaterial):SurfaceKind|null {
  const s=(name+' '+material.name).toLowerCase()
  if(/eye ivory|iris|pupil|lip clay|eyelid|eye_|iris_|pupil_|eyebrow|lip_/.test(s))return null
  if(/mercenary dark skin|neutral sculpt clay|anatomy|desktop_blockout/.test(s))return 'skin'
  if(/hair_|hair base|hair lock|beard/.test(s))return 'hair'
  if(/leather|couro|boots|boot_/.test(s))return 'leather'
  if(material.metalness>=.45||/steel|bronze clasp|gilded bronze|fittings/.test(s))return 'metal'
  if(/cloth_|cape_|gambeson|silk|wool|fabric|trousers|embroidery/.test(s))return 'fabric'
  return null
}
function texture(bytes:Uint8Array,srgb:boolean,repeat:number){
  const tex=new THREE.DataTexture(bytes,TEXTURE_SIZE,TEXTURE_SIZE,THREE.RGBAFormat)
  tex.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping
  tex.repeat.set(repeat,repeat)
  tex.magFilter=THREE.LinearFilter
  tex.minFilter=THREE.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}
export function createSurfaceTextures(kind:SurfaceKind){
  const n=TEXTURE_SIZE,config=profile[kind],seed=SURFACE_KINDS.indexOf(kind)+1
  const height=new Float32Array(n*n)
  const color=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4),normal=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n,v=y/n,r=noise(x,y,seed)
    let relief=0
    switch(kind){
      case 'skin':relief=.35*r+.16*Math.sin(TAU*13*u)*Math.sin(TAU*15*v);break
      case 'hair':relief=.48*Math.sin(TAU*(21*u+.25*Math.sin(TAU*v)))+.10*r;break
      case 'fabric':relief=.23*Math.sin(TAU*16*u)+.23*Math.sin(TAU*16*v)+.06*r;break
      case 'leather':relief=.30*r+.17*Math.sin(TAU*7*u)*Math.cos(TAU*9*v);break
      case 'metal':relief=.12*r+.22*Math.sin(TAU*(31*v+.11*Math.sin(TAU*3*u)));break
      case 'wood':relief=.40*Math.sin(TAU*(9*u+.32*Math.sin(TAU*2*v)))+.07*r;break
    }
    height[y*n+x]=relief
    const a=(y*n+x)*4
    const c=Math.round(255*clamp(1-config.tint*(.55+relief*.55)))
    const g=Math.round(255*clamp(config.rough+relief*.12))
    color.set([c,c,c,255],a);rough.set([g,g,g,255],a)
  }
  const sample=(x:number,y:number)=>height[((y+n)%n)*n+((x+n)%n)]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const dx=(sample(x+1,y)-sample(x-1,y))*config.normal
    const dy=(sample(x,y+1)-sample(x,y-1))*config.normal
    const len=Math.hypot(dx,dy,1)
    normal.set([Math.round(127.5*(1-dx/len)),Math.round(127.5*(1-dy/len)),Math.round(127.5*(1+1/len)),255],(y*n+x)*4)
  }
  return {color:texture(color,true,config.repeat),roughness:texture(rough,false,config.repeat),normal:texture(normal,false,config.repeat)}
}

// Imported assets without UVs get a local planar fallback. No topology or weights change.
// This is deliberately not a substitute for hand-authored UV islands or baking.
export function withSurfaceUV(source:THREE.BufferGeometry){
  const pos=source.getAttribute('position')
  const uv=source.getAttribute('uv')
  if(uv&&uv.count===pos.count)return source
  const result=source.clone()
  result.computeBoundingBox()
  const size=result.boundingBox!.getSize(new THREE.Vector3())
  const axes=[0,1,2].sort((a,b)=>size.getComponent(b)-size.getComponent(a))
  const values=new Float32Array(pos.count*2)
  const point=new THREE.Vector3()
  for(let i=0;i<pos.count;i++){
    point.fromBufferAttribute(pos,i)
    values[i*2]=point.getComponent(axes[0])*2
    values[i*2+1]=point.getComponent(axes[1])*2
  }
  result.setAttribute('uv',new THREE.BufferAttribute(values,2))
  return result
}

export function createSurfaceLibrary(){
  const cache=new Map<SurfaceKind,ReturnType<typeof createSurfaceTextures>>()
  const apply=(material:THREE.MeshStandardMaterial,kind:SurfaceKind)=>{
    let maps=cache.get(kind)
    if(!maps){maps=createSurfaceTextures(kind);cache.set(kind,maps)}
    material.map=maps.color
    material.roughnessMap=maps.roughness
    material.normalMap=maps.normal
    material.normalScale.setScalar(.6)
    material.userData.v3Surface=kind
    material.needsUpdate=true
  }
  return {
    apply,
    get kinds(){return [...cache.keys()].sort()},
    get bytes(){return cache.size*3*TEXTURE_SIZE*TEXTURE_SIZE*4},
    dispose:()=>{for(const maps of cache.values()){maps.color.dispose();maps.roughness.dispose();maps.normal.dispose()}cache.clear()},
  }
}
