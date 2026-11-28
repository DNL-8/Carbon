import * as THREE from 'three'

// Base garments are always present in V3. Keep the original rigged GLB unchanged;
// remove only underlying skin triangles in the render copy, not the visible face/hands.
export function isExposedSkin(point:THREE.Vector3,width:number){
  const x=Math.abs(point.x)
  if(point.y>=1.56)return true
  if(point.y>=1.535&&x<.105)return true
  return point.y<=.975&&point.y>=.77&&x>=.38*width
}
export function maskCoveredSkin(source:THREE.BufferGeometry,world:THREE.Matrix4,width:number){
  const position=source.getAttribute('position')
  const index=source.index
  const count=index?.count??position.count
  const exposed=new Uint8Array(position.count)
  const point=new THREE.Vector3()
  for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i).applyMatrix4(world)
    exposed[i]=isExposedSkin(point,width)?1:0
  }
  const indices:number[]=[]
  for(let i=0;i<count;i+=3){
    const a=index?index.getX(i):i,b=index?index.getX(i+1):i+1,c=index?index.getX(i+2):i+2
    // Keep triangles crossing the boundary to avoid gaps at neck and wrists.
    if(exposed[a]||exposed[b]||exposed[c])indices.push(a,b,c)
  }
  const geometry=source.clone()
  geometry.clearGroups()
  geometry.setIndex(indices)
  geometry.setDrawRange(0,indices.length)
  return {geometry,removed:(count-indices.length)/3}
}
