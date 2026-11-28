import * as THREE from 'three'
export type AvatarPose = 'rest'|'guard'
export type AvatarMotion = 'idle'|'attack'|'cultivate'
export const MOTION_DURATION: Record<AvatarMotion,number> = {idle:4,cultivate:5,attack:1.4}
type Rotation = readonly [number,number,number]
type Rotations = Record<string,Rotation>
const guard:Rotations={RIG_Forearm_R:[.48,0,0],RIG_Forearm_L:[.38,0,0],RIG_UpperArm_R:[.16,0,0],RIG_UpperArm_L:[-.16,0,0],RIG_Head:[.08,0,0]}
const smooth=(t:number)=>t*t*(3-2*t)
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const ZERO:Rotation=[0,0,0]

export function motionRotations(motion:AvatarMotion,time:number,style:'murim'|'cacador'):Rotations {
  const duration=MOTION_DURATION[motion]
  const t=motion==='attack'?Math.max(0,Math.min(1,time/duration)):((time%duration)+duration)%duration/duration
  const wave=Math.sin(t*Math.PI*2)
  if(motion==='idle')return {
    RIG_Chest:[.018*wave,0,.009*wave],RIG_Spine:[.009*wave,0,0],
    RIG_Head:[-.014*wave,.016*wave,0],RIG_Clavicle_R:[0,0,.015*wave],
    RIG_Clavicle_L:[0,0,-.015*wave],RIG_CapeUpper:[.016*wave,0,0],RIG_CapeLower:[.023*wave,0,0],
  }
  if(motion==='cultivate')return {
    RIG_Chest:[.027*wave,0,0],RIG_Head:[.045+.015*wave,0,0],
    RIG_UpperArm_R:[.22,0,-.17],RIG_UpperArm_L:[.22,0,.17],
    RIG_Forearm_R:[.56,0,-.12],RIG_Forearm_L:[.56,0,.12],
    RIG_Hand_R:[0,0,.08],RIG_Hand_L:[0,0,-.08],
    RIG_CapeUpper:[.035*wave,0,0],RIG_CapeLower:[.05*wave,0,0],
  }
  // One-shot preview: anticipation, controlled swing, recovery; ends at guard.
  const start=guard
  const windup:Rotations={...guard,RIG_Chest:[0,-.15,0],RIG_UpperArm_R:[-.18,.16,-.22],RIG_Forearm_R:[.70,0,.08],RIG_Hand_R:[.10,0,0],RIG_CapeUpper:[-.06,0,0]}
  const strike:Rotations={...guard,RIG_Chest:[.06,.18,0],RIG_UpperArm_R:[style==='murim'?.65:.52,-.14,.14],RIG_Forearm_R:[.24,0,-.12],RIG_Hand_R:[-.12,0,.06],RIG_CapeUpper:[.12,0,0],RIG_CapeLower:[.13,0,0]}
  const [a,b,f]=t<.28?[start,windup,smooth(t/.28)] as const:t<.55?[windup,strike,smooth((t-.28)/.27)] as const:[strike,start,smooth((t-.55)/.45)] as const
  return Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(name=>{
    const x=a[name]??ZERO,y=b[name]??ZERO
    return [name,[mix(x[0],y[0],f),mix(x[1],y[1],f),mix(x[2],y[2],f)] as Rotation]
  }))
}

export function applyRotations(scene:THREE.Object3D,rotations:Rotations) {
  let bones=0,changed=0
  scene.traverse(object=>{
    if(!(object instanceof THREE.Bone))return
    bones++
    if(!object.userData.v3RestQuaternion)object.userData.v3RestQuaternion=object.quaternion.toArray()
    object.quaternion.fromArray(object.userData.v3RestQuaternion)
    const r=rotations[object.name]
    if(r&&r.some(v=>Math.abs(v)>1e-7)){object.rotateX(r[0]);object.rotateY(r[1]);object.rotateZ(r[2]);changed++}
  })
  scene.updateMatrixWorld(true)
  return {bones,changed}
}
export function applyAvatarPose(scene:THREE.Object3D,pose:AvatarPose) {
  return applyRotations(scene,pose==='guard'?guard:{})
}
export function applyAvatarMotion(scene:THREE.Object3D,motion:AvatarMotion,time:number,style:'murim'|'cacador') {
  return applyRotations(scene,motionRotations(motion,time,style))
}
