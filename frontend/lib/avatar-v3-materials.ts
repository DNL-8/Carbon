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
// Periodic interpolated noise avoids discontinuities across repeated UV tiles.
function tileNoise(u:number,v:number,cells:number,seed:number){
  const x=u*cells,y=v*cells,ix=Math.floor(x),iy=Math.floor(y)
  const ease=(n:number)=>n*n*(3-2*n)
  const fx=ease(x-ix),fy=ease(y-iy)
  const sample=(a:number,b:number)=>noise((a+cells)%cells,(b+cells)%cells,seed)
  const lo=sample(ix,iy)*(1-fx)+sample(ix+1,iy)*fx
  const hi=sample(ix,iy+1)*(1-fx)+sample(ix+1,iy+1)*fx
  return lo*(1-fy)+hi*fy
}
// Roughness maps modulate the authored material roughness, not replace it.
const profile:Record<SurfaceKind,{rough:number;variation:number;normal:number;scale:number;tint:number;repeat:number}>={
  skin:{rough:.94,variation:.07,normal:.13,scale:.28,tint:.035,repeat:3},
  hair:{rough:.88,variation:.15,normal:.42,scale:.60,tint:.10,repeat:2},
  fabric:{rough:.94,variation:.10,normal:.52,scale:.66,tint:.12,repeat:3},
  leather:{rough:.90,variation:.17,normal:.42,scale:.62,tint:.14,repeat:2},
  metal:{rough:.88,variation:.21,normal:.24,scale:.40,tint:.10,repeat:2},
  wood:{rough:.90,variation:.13,normal:.32,scale:.65,tint:.19,repeat:2},
}
export function surfaceKind(name:string,material:THREE.MeshStandardMaterial):SurfaceKind|null {
  const object=name.toLowerCase(), authored=material.name.toLowerCase()
  const s=object+' '+authored
  // Classify authored materials first: a steel clasp on a boot is not leather.
  // Never apply grain to eyes, lips or facial expression meshes.
  if(/eye ivory|iris|pupil|lip clay|eyelid|eye_|iris_|pupil_|eyebrow|brow_|lip_|upperlip|lowerlip/.test(s))return null
  if(/mercenary dark skin|neutral sculpt clay/.test(authored))return 'skin'
  if(/hair base|hair lock|beard/.test(authored))return 'hair'
  if(material.metalness>=.45||/steel|bronze|fittings/.test(authored))return 'metal'
  if(/leather|couro|boots/.test(authored))return 'leather'
  if(/wood|madeira/.test(authored))return 'wood'
  if(/gambeson|silk|wool|fabric|trousers|embroidery/.test(authored))return 'fabric'
  if(/anatomy|desktop_blockout/.test(object))return 'skin'
  if(/hair_|beard_/.test(object))return 'hair'
  if(/boot_/.test(object))return 'leather'
  if(/cloth_|cape_/.test(object))return 'fabric'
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
    const broad=tileNoise(u,v,5,seed+11),fine=tileNoise(u,v,24,seed+29)
    const detail=tileNoise(u,v,40,seed+47)
    let relief=0
    switch(kind){
      case 'skin':
        // Small pores and subtle unevenness, without exaggerated skin grain.
        relief=.12*(r-.5)+.18*(fine-.5)+.14*(detail-.5);break
      case 'hair':
        relief=.34*Math.sin(TAU*(21*u+.25*Math.sin(TAU*v)))+.16*Math.sin(TAU*(37*u+.12*Math.sin(TAU*2*v)))+.12*(fine-.5);break
      case 'fabric':{
        // Alternating warp and weft strands form a tiled woven surface.
        const warp=Math.sin(TAU*16*u),weft=Math.sin(TAU*16*v)
        const thread=.08*Math.sin(TAU*32*u)*Math.cos(TAU*32*v)
        relief=.18*warp+.18*weft+.17*warp*weft+thread+.035*(r-.5);break
      }
      case 'leather':
        const grain=Math.abs(fine-.5)
        relief=.38*(grain-.25)+.19*(detail-.5)+.15*(broad-.5)+.05*(r-.5);break
      case 'metal':
        // Directional brushing and low-frequency patina; no baked highlights.
        relief=.14*Math.sin(TAU*(31*v+.11*Math.sin(TAU*3*u)))+.12*(fine-.5)+.10*(detail-.5);break
      case 'wood':
        relief=.40*Math.sin(TAU*(9*u+.32*Math.sin(TAU*2*v)))+.10*(fine-.5);break
    }
    height[y*n+x]=relief
    const a=(y*n+x)*4
    const c=Math.round(255*clamp(1-config.tint*(.50+.55*relief+.45*broad)))
    // Keep authored roughness and metalness authoritative; map modulates roughness only.
    const g=Math.round(255*clamp(config.rough+config.variation*(broad-.5+relief*.6+(.12*(detail-.5)))))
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
    material.normalScale.setScalar(profile[kind].scale)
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
