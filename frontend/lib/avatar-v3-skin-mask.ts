import * as THREE from 'three'

// Quantized skinned GLBs bake dequantization into inverse bind matrices. The
// raw POSITION attribute is not in metres; use the skinned rest vertex instead.
export function exposedSkinRegion(point:THREE.Vector3,width:number){
  const x=Math.abs(point.x)
  if(point.y>=1.56||(point.y>=1.535&&x<.105))return 'head'
  if(point.y<=.985&&point.y>=.77&&x>=.38*width)return point.x>=0?'rightHand':'leftHand'
  return null
}
export function maskCoveredSkin(source:THREE.BufferGeometry,world:THREE.Matrix4,width:number,restVertex?:(index:number,target:THREE.Vector3)=>void){
  const position=source.getAttribute('position')
  const index=source.index
  const count=index?.count??position.count
  const exposed=new Uint8Array(position.count)
  const regions={head:0,leftHand:0,rightHand:0}
  const point=new THREE.Vector3()
  for(let i=0;i<position.count;i++){
    if(restVertex)restVertex(i,point)
    else point.fromBufferAttribute(position,i)
    point.applyMatrix4(world)
    const region=exposedSkinRegion(point,width)
    if(region){exposed[i]=1;regions[region]++}
  }
  const indices:number[]=[]
  for(let i=0;i<count;i+=3){
    const a=index?index.getX(i):i,b=index?index.getX(i+1):i+1,c=index?index.getX(i+2):i+2
    // Keep all triangles crossing the exposed-region boundary.
    if(exposed[a]||exposed[b]||exposed[c])indices.push(a,b,c)
  }
  const geometry=source.clone()
  geometry.clearGroups()
  geometry.setIndex(indices)
  geometry.setDrawRange(0,indices.length)
  return {geometry,removed:(count-indices.length)/3,regions}
}

export function maskSkinnedBody(mesh:THREE.SkinnedMesh,width:number){
  const original=mesh.geometry
  const candidate=maskCoveredSkin(original,mesh.matrixWorld,width,(index,target)=>{mesh.getVertexPosition(index,target)})
  // Fail closed visually: leave the complete body intact if any exposed
  // anatomical region is missing, or the mask removes an implausible fraction.
  const total=(original.index?.count??original.getAttribute('position').count)/3
  const valid=Object.values(candidate.regions).every(n=>n>20)&&candidate.removed>0&&candidate.removed<total*.98
  if(!valid){candidate.geometry.dispose();return null}
  return candidate
}
