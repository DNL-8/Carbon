'use client'

import { Component, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Alert, Box, Button, ButtonGroup, Typography } from '@mui/material'
import { Canvas, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { assembleV3, type StyleV3 } from '../lib/avatar-v3-visual'
import { applyAvatarPose, type AvatarPose } from '../lib/avatar-v3-pose'
import type { ArsenalV3Item } from './arsenal-v3'

type Metrics = {bones:number;poseChanged:number;triangles:number;visibleTriangles:number;equipment:Record<string,string>;families:Record<string,string>}
class AvatarError extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<Alert severity="warning">Modelo V3 indisponível neste dispositivo ou pacote. O Arsenal clássico permanece disponível.</Alert>:this.props.children}
}
function Model({style,selected,angle,pose,onMetrics}:{style:StyleV3;selected:readonly ArsenalV3Item[];angle:number;pose:AvatarPose;onMetrics:(value:Metrics)=>void}){
  const gltf=useLoader(GLTFLoader,'/assets/avatar-v3/'+style+'.glb',loader=>loader.setMeshoptDecoder(MeshoptDecoder))
  const assembly=useMemo(()=>assembleV3(gltf.scene,style,selected),[gltf.scene,style,selected])
  const invalidate=useThree(state=>state.invalidate)
  useEffect(()=>{
    const rig=applyAvatarPose(assembly.scene,pose)
    onMetrics({bones:rig.bones,poseChanged:rig.changed,triangles:assembly.triangles,visibleTriangles:assembly.visibleTriangles,equipment:assembly.equipment,families:assembly.families})
    invalidate()
  },[assembly,pose,onMetrics,invalidate])
  useEffect(()=>()=>assembly.dispose(),[assembly])
  return <primitive object={assembly.scene} rotation={[0,angle,0]} dispose={null}/>
}
export function AvatarV3Preview({style,selected}:{style:StyleV3;selected:readonly ArsenalV3Item[]}){
  const [angle,setAngle]=useState(0)
  const [pose,setPose]=useState<AvatarPose>('rest')
  const [metrics,setMetrics]=useState<Metrics>()
  return <Box component="section" aria-label="Modelo 3D V3" sx={{border:1,borderColor:'divider',p:1,minWidth:0}}>
    <Typography variant="caption">Protótipo 3D V3 · somente os equipamentos selecionados · rig anatômico experimental</Typography>
    <ButtonGroup size="small" aria-label="Câmera V3">
      <Button onClick={()=>setAngle(v=>v-Math.PI/4)}>Girar esquerda</Button>
      <Button onClick={()=>setAngle(0)}>Frente</Button>
      <Button onClick={()=>setAngle(v=>v+Math.PI/4)}>Girar direita</Button>
    </ButtonGroup>
    <ButtonGroup size="small" aria-label="Pose V3"><Button aria-pressed={pose==='rest'} onClick={()=>setPose('rest')}>Neutra</Button><Button aria-pressed={pose==='guard'} onClick={()=>setPose('guard')}>Guarda</Button></ButtonGroup>
    <AvatarError key={style}>
      <Box sx={{height:{xs:360,md:480},backgroundColor:'#15171d'}}>
        <Canvas frameloop="demand" dpr={1} camera={{position:[0,1.0,3.5],fov:34,near:.01,far:30}}
          onCreated={({camera})=>camera.lookAt(0,.93,0)} fallback={<Typography>WebGL indisponível.</Typography>}>
          <color attach="background" args={['#15171d']}/>
          <hemisphereLight args={['#ffffff','#40372d',2]}/>
          <directionalLight position={[3,4,4]} color="#ffe7ca" intensity={3}/>
          <directionalLight position={[-3,2,-3]} color="#99baff" intensity={2}/>
          <Suspense fallback={null}><Model style={style} selected={selected} angle={angle} pose={pose} onMetrics={setMetrics}/></Suspense>
        </Canvas>
      </Box>
    </AvatarError>
    <Typography role="status" data-avatar-v3-style={style} data-triangles={metrics?.triangles??0} data-bones={metrics?.bones??0} data-pose-changed={metrics?.poseChanged??0}
      data-visible-triangles={metrics?.visibleTriangles??0} data-equipment={JSON.stringify(metrics?.equipment??{})}
      data-families={JSON.stringify(metrics?.families??{})}>
      {metrics?metrics.triangles.toLocaleString('pt-BR')+' triângulos no protótipo':'Carregando modelo V3…'}
    </Typography>
  </Box>
}
