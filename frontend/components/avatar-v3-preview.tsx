'use client'

import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Alert, Box, Button, ButtonGroup, MenuItem, TextField, Typography } from '@mui/material'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { assembleV3, type StyleV3 } from '../lib/avatar-v3-visual'
import { applyAvatarPose, applyAvatarMotion, MOTION_DURATION, type AvatarMotion, type AvatarPose } from '../lib/avatar-v3-pose'
import { createEnergyAura, type EnergyQuality } from '../lib/avatar-v3-energy'
import { QUALITY_BUDGETS, QUALITY_LABELS, QUALITY_ORDER, assetURL, nextLowerQuality, slowFrameCount, type AvatarQuality } from '../lib/avatar-v3-quality'
import type { ArsenalV3Item } from './arsenal-v3'

type Metrics = {exposedSkinRegions:{head:number;leftHand:number;rightHand:number};maskedSkinTriangles:number;quality:AvatarQuality;surfaceKinds:string[];textureBytes:number;uvFallbacks:number;energyTriangles:number;particles:number;bones:number;poseChanged:number;triangles:number;visibleTriangles:number;equipment:Record<string,string>;families:Record<string,string>}
class AvatarError extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<Alert severity="warning">Modelo V3 indisponível neste dispositivo ou pacote. O Arsenal clássico permanece disponível.</Alert>:this.props.children}
}
function Model({style,selected,angle,pose,motion,energy,quality,adaptive,onDowngrade,onMetrics,onFinished}:{style:StyleV3;selected:readonly ArsenalV3Item[];angle:number;pose:AvatarPose;motion:AvatarMotion|null;energy:EnergyQuality;quality:AvatarQuality;adaptive:boolean;onDowngrade:()=>void;onMetrics:(value:Metrics)=>void;onFinished:()=>void}){
  const gltf=useLoader(GLTFLoader,assetURL(style,quality),loader=>loader.setMeshoptDecoder(MeshoptDecoder))
  const assembly=useMemo(()=>assembleV3(gltf.scene,style,selected),[gltf.scene,style,selected])
  const aura=useMemo(()=>createEnergyAura(style,energy),[style,energy])
  const invalidate=useThree(state=>state.invalidate)
  const elapsed=useRef(0)
  const sample=useRef(0)
  const finished=useRef(false)
  const slow=useRef(0)
  useFrame((_,delta)=>{
    if(!motion||finished.current)return
    elapsed.current+=Math.min(delta,.1)
    if(adaptive&&motion!=='attack'&&quality!=='economy'&&elapsed.current>1){
      slow.current=slowFrameCount(slow.current,delta)
      if(slow.current>=45){finished.current=true;onDowngrade();return}
    }
    sample.current+=Math.min(delta,.1)
    if(sample.current>=1/30||elapsed.current>=MOTION_DURATION[motion]){
      sample.current=0
      applyAvatarMotion(assembly.scene,motion,elapsed.current,style)
      aura?.update(elapsed.current,motion)
    }
    if(motion==='attack'&&elapsed.current>=MOTION_DURATION.attack){finished.current=true;onFinished();return}
    invalidate()
  })
  useEffect(()=>{
    elapsed.current=0
    sample.current=0
    finished.current=false
    slow.current=0
    const rig=motion?applyAvatarMotion(assembly.scene,motion,0,style):applyAvatarPose(assembly.scene,pose)
    aura?.update(0,motion)
    const energyTriangles=aura?.triangles??0
    if(assembly.triangles+energyTriangles>QUALITY_BUDGETS[quality])throw new Error('Orçamento V3 com energia excedido')
    onMetrics({quality,exposedSkinRegions:assembly.exposedSkinRegions,maskedSkinTriangles:assembly.maskedSkinTriangles,surfaceKinds:assembly.surfaceKinds,textureBytes:assembly.textureBytes,uvFallbacks:assembly.uvFallbacks,energyTriangles,particles:aura?.particles??0,bones:rig.bones,poseChanged:rig.changed,triangles:assembly.triangles+energyTriangles,visibleTriangles:assembly.visibleTriangles+energyTriangles,equipment:assembly.equipment,families:assembly.families})
    invalidate()
  },[assembly,pose,motion,style,aura,quality,onMetrics,invalidate])
  useEffect(()=>()=>assembly.dispose(),[assembly])
  useEffect(()=>()=>aura?.dispose(),[aura])
  return <group rotation={[0,angle,0]}><primitive object={assembly.scene} dispose={null}/>{aura&&<primitive object={aura.group} dispose={null}/>}</group>
}
export function AvatarV3Preview({style,selected}:{style:StyleV3;selected:readonly ArsenalV3Item[]}){
  const [angle,setAngle]=useState(0)
  const [pose,setPose]=useState<AvatarPose>('rest')
  const [motion,setMotion]=useState<AvatarMotion|null>(null)
  const [energy,setEnergy]=useState<EnergyQuality>('off')
  const [quality,setQuality]=useState<AvatarQuality>('high')
  const [adaptive,setAdaptive]=useState(true)
  const [reduced,setReduced]=useState(false)
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync=()=>{setReduced(media.matches);if(media.matches)setMotion(null)}
    sync();media.addEventListener('change',sync)
    return ()=>media.removeEventListener('change',sync)
  },[])
  const selectPose=(next:AvatarPose)=>{setMotion(null);setPose(next)}
  const startMotion=(next:AvatarMotion)=>{if(!reduced)setMotion(next)}
  const [metrics,setMetrics]=useState<Metrics>()
  return <Box component="section" aria-label="Modelo 3D V3" sx={{border:1,borderColor:'divider',p:1,minWidth:0}}>
    <Typography variant="caption">Protótipo 3D V3 · somente os equipamentos selecionados · rig e materiais PBR experimentais</Typography>
    <ButtonGroup size="small" aria-label="Câmera V3">
      <Button onClick={()=>setAngle(v=>v-Math.PI/4)}>Girar esquerda</Button>
      <Button onClick={()=>setAngle(0)}>Frente</Button>
      <Button onClick={()=>setAngle(v=>v+Math.PI/4)}>Girar direita</Button>
    </ButtonGroup>
    <ButtonGroup size="small" aria-label="Pose V3"><Button aria-pressed={pose==='rest'} onClick={()=>selectPose('rest')}>Neutra</Button><Button aria-pressed={pose==='guard'} onClick={()=>selectPose('guard')}>Guarda</Button></ButtonGroup>
    <Box sx={{display:'flex',flexWrap:'wrap',gap:1}} role="group" aria-label="Animações V3">
      <Button size="small" variant="outlined" disabled={reduced} aria-pressed={motion==='idle'} onClick={()=>startMotion('idle')}>Respiração</Button>
      <Button size="small" variant="outlined" disabled={reduced||motion==='attack'} aria-pressed={motion==='attack'} onClick={()=>startMotion('attack')}>Ataque</Button>
      <Button size="small" variant="outlined" disabled={reduced} aria-pressed={motion==='cultivate'} onClick={()=>startMotion('cultivate')}>{style==='murim'?'Cultivo':'Concentração'}</Button>
      <Button size="small" disabled={!motion} onClick={()=>setMotion(null)}>Parar animação</Button>
    </Box>
    {reduced&&<Typography variant="caption">Movimento reduzido: use as poses estáticas.</Typography>}
    <Box sx={{display:'flex',flexWrap:'wrap',gap:1,alignItems:'center'}} role="group" aria-label="Energia V3">
      <Typography variant="caption">{style==='murim'?'Qi dourado':'Mana azul'}</Typography>
      <Button size="small" aria-pressed={energy==='off'} onClick={()=>setEnergy('off')}>Sem aura</Button>
      <Button size="small" aria-pressed={energy==='low'} onClick={()=>setEnergy('low')}>Aura suave</Button>
      <Button size="small" aria-pressed={energy==='high'} onClick={()=>setEnergy('high')}>Aura intensa</Button>
    </Box>
    <Box sx={{display:'flex',flexWrap:'wrap',gap:1,alignItems:'center'}} role="group" aria-label="Qualidade gráfica V3">
      <TextField select size="small" label="Qualidade gráfica" value={quality} onChange={e=>{setMotion(null);setQuality(e.target.value as AvatarQuality)}}>
        {QUALITY_ORDER.map(q=><MenuItem key={q} value={q}>{QUALITY_LABELS[q]}</MenuItem>)}
      </TextField>
      <Button size="small" variant="outlined" aria-pressed={adaptive} onClick={()=>setAdaptive(v=>!v)}>Ajuste automático</Button>
      <Typography variant="caption">Limite: {QUALITY_BUDGETS[quality].toLocaleString('pt-BR')} triângulos</Typography>
    </Box>
    <AvatarError key={style+'-'+quality}>
      <Box sx={{height:{xs:360,md:480},backgroundColor:'#15171d'}}>
        <Canvas frameloop="demand" dpr={1} camera={{position:[0,1.0,3.5],fov:34,near:.01,far:30}}
          onCreated={({camera})=>camera.lookAt(0,.93,0)} fallback={<Typography>WebGL indisponível.</Typography>}>
          <color attach="background" args={['#15171d']}/>
          <hemisphereLight args={['#e6edf9','#54483b',1.55]}/>
          <directionalLight position={[3,4,4]} color="#fff0db" intensity={2.6}/>
          <directionalLight position={[-3,2,2]} color="#c5d7ee" intensity={.65}/>
          <directionalLight position={[-3,2,-3]} color="#99baff" intensity={1.65}/>
          <Suspense fallback={null}><Model style={style} selected={selected} angle={angle} pose={pose} motion={motion} energy={energy} quality={quality} adaptive={adaptive} onDowngrade={()=>{setMotion(null);setQuality(nextLowerQuality)}} onMetrics={setMetrics} onFinished={()=>{setPose('guard');setMotion(null)}}/></Suspense>
        </Canvas>
      </Box>
    </AvatarError>
    <Typography role="status" data-avatar-v3-style={style} data-quality={quality} data-loaded-quality={metrics?.quality??''} data-triangles={metrics?.quality===quality?metrics.triangles:0} data-bones={metrics?.bones??0} data-motion={motion??'stopped'} data-energy={energy} data-energy-triangles={metrics?.energyTriangles??0} data-energy-particles={metrics?.particles??0} data-pose-changed={metrics?.poseChanged??0}
      data-exposed-skin-regions={JSON.stringify(metrics?.exposedSkinRegions??{})} data-masked-skin-triangles={metrics?.maskedSkinTriangles??0} data-pbr-surfaces={JSON.stringify(metrics?.surfaceKinds??[])} data-texture-bytes={metrics?.textureBytes??0} data-uv-fallbacks={metrics?.uvFallbacks??0}
      data-visible-triangles={metrics?.visibleTriangles??0} data-equipment={JSON.stringify(metrics?.equipment??{})}
      data-families={JSON.stringify(metrics?.families??{})}>
      {metrics?.quality===quality?metrics.triangles.toLocaleString('pt-BR')+' triângulos no protótipo':'Carregando modelo V3…'}
    </Typography>
  </Box>
}
