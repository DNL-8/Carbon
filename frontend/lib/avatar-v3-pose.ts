import * as THREE from 'three'
export type AvatarPose = 'rest'|'guard'
export function applyAvatarPose(scene:THREE.Object3D,pose:AvatarPose) {
  const angles:Record<string,number>={RIG_Forearm_R:.48,RIG_Forearm_L:.38,RIG_UpperArm_R:.16,RIG_UpperArm_L:-.16,RIG_Head:.08}
  let bones=0,changed=0
  scene.traverse(object=>{
    if(!(object instanceof THREE.Bone))return
    bones++
    if(!object.userData.v3RestQuaternion)object.userData.v3RestQuaternion=object.quaternion.toArray()
    object.quaternion.fromArray(object.userData.v3RestQuaternion)
    if(pose==='guard'&&angles[object.name]){object.rotateX(angles[object.name]);changed++}
  })
  scene.updateMatrixWorld(true)
  return {bones,changed}
}
