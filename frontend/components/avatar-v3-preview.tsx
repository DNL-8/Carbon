'use client'

import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Alert, Box, Button, ButtonGroup, MenuItem, TextField, Typography } from '@mui/material'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { avatarFraming, AVATAR_FOV, type AvatarView } from '../lib/avatar-v3-framing'
import { assembleV3, type StyleV3 } from '../lib/avatar-v3-visual'
import { applyAvatarPose, applyAvatarMotion, MOTION_DURATION, type AvatarMotion, type AvatarPose } from '../lib/avatar-v3-pose'
import { createEnergyAura, type EnergyQuality } from '../lib/avatar-v3-energy'
import { CONTACT_SHADOW_TRIANGLES, CONTACT_SHADOW_VERTEX, CONTACT_SHADOW_FRAGMENT } from '../lib/avatar-v3-stage'
import { QUALITY_BUDGETS, QUALITY_LABELS, QUALITY_ORDER, assetURL, nextLowerQuality, slowFrameCount, type AvatarQuality } from '../lib/avatar-v3-quality'
import { AUDIT_MS, summarizeFrameTimes, type FrameAuditResult } from '../lib/avatar-v3-performance'
import type { ArsenalV3Item } from './arsenal-v3'

type Metrics = {exposedSkinRegions:{head:number;leftHand:number;rightHand:number};maskedSkinTriangles:number;quality:AvatarQuality;surfaceKinds:string[];textureBytes:number;uvFallbacks:number;energyTriangles:number;particles:number;bones:number;poseChanged:number;triangles:number;visibleTriangles:number;equipment:Record<string,string>;families:Record<string,string>}
class AvatarError extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<Alert severity="warning">Modelo V3 indisponível neste dispositivo ou pacote. O Arsenal clássico permanece disponível.</Alert>:this.props.children}
}
function AvatarCamera({view}:{view:AvatarView}){
  const camera=useThree(state=>state.camera)
  const width=useThree(state=>state.size.width)
  const height=useThree(state=>state.size.height)
  const invalidate=useThree(state=>state.invalidate)
  useEffect(()=>{
    const frame=avatarFraming(view,width,height)
    camera.position.set(0,frame.targetY,frame.distance)
    camera.lookAt(0,frame.targetY,0)
    camera.updateMatrixWorld()
    invalidate()
  },[camera,width,height,view,invalidate])
  return null
}
function FrameAudit({active,onFinish,assemblyKey}:{active:boolean;onFinish:(result:FrameAuditResult|null)=>void;assemblyKey:string}){
  const gl=useThree(state=>state.gl)
  const sample=useRef<{start:number;last:number;frames:number[];done:boolean;key:string}>({start:0,last:0,frames:[],done:false,key:''})
  useEffect(()=>{
    sample.current={start:0,last:0,frames:[],done:false,key:''}
    if(!active)return
    const abort=()=>{if(!sample.current.done){sample.current.done=true;onFinish(null)}}
    const visibility=()=>{if(document.hidden)abort()}
    document.addEventListener('visibilitychange',visibility)
    gl.domElement.addEventListener('webglcontextlost',abort)
    visibility()
    return ()=>{
      document.removeEventListener('visibilitychange',visibility)
      gl.domElement.removeEventListener('webglcontextlost',abort)
    }
  },[active,gl,onFinish])
  useFrame(()=>{
    if(!active||sample.current.done)return
    const s=sample.current,now=performance.now()
    if(!s.start){s.start=now;s.last=now;s.key=assemblyKey;return}
    if(s.key!==assemblyKey){s.done=true;onFinish(null);return}
    if(now-s.start<=1000){s.last=now;return}
    s.frames.push(now-s.last);s.last=now
    if(now-s.start<1000+AUDIT_MS)return
    s.done=true
    const result=summarizeFrameTimes(s.frames)
    onFinish(result?{...result,width:gl.domElement.width,height:gl.domElement.height,drawCalls:gl.info.render.calls,geometries:gl.info.memory.geometries,textures:gl.info.memory.textures}:null)
  })
  return null
}
function Model({style,selected,angle,pose,motion,energy,quality,adaptive,onDowngrade,onMetrics,onFinished,auditing,onAuditFinish}:{style:StyleV3;selected:readonly ArsenalV3Item[];angle:number;pose:AvatarPose;motion:AvatarMotion|null;energy:EnergyQuality;quality:AvatarQuality;adaptive:boolean;onDowngrade:()=>void;onMetrics:(value:Metrics)=>void;onFinished:()=>void;auditing:boolean;onAuditFinish:(result:FrameAuditResult|null)=>void}){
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
    if(sample.current>=1/30||(motion==='attack'&&elapsed.current>=MOTION_DURATION.attack)){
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
    const stageTriangles=CONTACT_SHADOW_TRIANGLES
    if(assembly.triangles+energyTriangles+stageTriangles>QUALITY_BUDGETS[quality])throw new Error('Orçamento V3 com energia e sombra excedido')
    onMetrics({quality,exposedSkinRegions:assembly.exposedSkinRegions,maskedSkinTriangles:assembly.maskedSkinTriangles,surfaceKinds:assembly.surfaceKinds,textureBytes:assembly.textureBytes,uvFallbacks:assembly.uvFallbacks,energyTriangles,particles:aura?.particles??0,bones:rig.bones,poseChanged:rig.changed,triangles:assembly.triangles+energyTriangles+stageTriangles,visibleTriangles:assembly.visibleTriangles+energyTriangles+stageTriangles,equipment:assembly.equipment,families:assembly.families})
    invalidate()
  },[assembly,pose,motion,style,aura,quality,onMetrics,invalidate])
  useEffect(()=>()=>assembly.dispose(),[assembly])
  useEffect(()=>()=>aura?.dispose(),[aura])
  return <group rotation={[0,angle,0]}>
    <mesh position={[0,.002,0]} rotation={[-Math.PI/2,0,0]}>
      <planeGeometry args={[1.45,.95]}/>
      <shaderMaterial vertexShader={CONTACT_SHADOW_VERTEX} fragmentShader={CONTACT_SHADOW_FRAGMENT} transparent depthWrite={false} toneMapped={false}/>
    </mesh>
    <primitive object={assembly.scene} dispose={null}/>{aura&&<primitive object={aura.group} dispose={null}/>}<FrameAudit active={auditing} assemblyKey={JSON.stringify(assembly.equipment)} onFinish={onAuditFinish}/></group>
}
export function AvatarV3Preview({style,selected}:{style:StyleV3;selected:readonly ArsenalV3Item[]}){
  const stageRef=useRef<HTMLDivElement>(null)
  const [angle,setAngle]=useState(0)
  const [view,setView]=useState<AvatarView>('full')
  const [pose,setPose]=useState<AvatarPose>('rest')
  const [motion,setMotion]=useState<AvatarMotion|null>(null)
  const [energy,setEnergy]=useState<EnergyQuality>('off')
  const [quality,setQuality]=useState<AvatarQuality>('high')
  const [adaptive,setAdaptive]=useState(true)
  const [reduced,setReduced]=useState(false)
  const [auditing,setAuditing]=useState(false)
  const [auditResult,setAuditResult]=useState<FrameAuditResult|null>(null)
  const [auditLabel,setAuditLabel]=useState('')
  const [auditInterrupted,setAuditInterrupted]=useState(false)
  const finishAudit=useCallback((result:FrameAuditResult|null)=>{setAuditing(false);setMotion(null);setAuditResult(result);setAuditInterrupted(!result)},[])
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync=()=>{setReduced(media.matches);if(media.matches){setMotion(null);setAuditing(false)}}
    sync();media.addEventListener('change',sync)
    return ()=>media.removeEventListener('change',sync)
  },[])
  const selectPose=(next:AvatarPose)=>{setMotion(null);setPose(next)}
  const startMotion=(next:AvatarMotion)=>{if(!reduced)setMotion(next)}
  const [metrics,setMetrics]=useState<Metrics>()
  const startAudit=()=>{setAuditLabel(QUALITY_LABELS[quality]+' · aura '+energy+' · '+(view==='full'?'corpo inteiro':'rosto'));setAuditResult(null);setAuditInterrupted(false);setMotion('idle');setAuditing(true)}
  return <Box component="section" aria-label="Modelo 3D V3" sx={{border:1,borderColor:'divider',p:1,minWidth:0}}>
    <Typography variant="caption">Protótipo 3D V3 · somente os equipamentos selecionados · rig e materiais PBR experimentais</Typography>
    <ButtonGroup size="small" aria-label="Câmera V3">
      <Button disabled={auditing} onClick={()=>setAngle(v=>v-Math.PI/4)}>Girar esquerda</Button>
      <Button disabled={auditing} onClick={()=>setAngle(0)}>Frente</Button>
      <Button disabled={auditing} onClick={()=>setAngle(v=>v+Math.PI/4)}>Girar direita</Button>
    </ButtonGroup>
    <Box sx={{display:'flex',flexWrap:'wrap',gap:1}} role="group" aria-label="Enquadramento V3">
      <Button size="small" variant="outlined" disabled={auditing} aria-pressed={view==='full'} onClick={()=>setView('full')}>Corpo inteiro</Button>
      <Button size="small" variant="outlined" disabled={auditing} aria-pressed={view==='face'} onClick={()=>{setMotion(null);setPose('rest');setAngle(0);setView('face')}}>Detalhe do rosto</Button>
    </Box>
    <ButtonGroup size="small" aria-label="Pose V3"><Button disabled={auditing} aria-pressed={pose==='rest'} onClick={()=>selectPose('rest')}>Neutra</Button><Button disabled={auditing} aria-pressed={pose==='guard'} onClick={()=>selectPose('guard')}>Guarda</Button></ButtonGroup>
    <Box sx={{display:'flex',flexWrap:'wrap',gap:1}} role="group" aria-label="Animações V3">
      <Button size="small" variant="outlined" disabled={reduced||auditing} aria-pressed={motion==='idle'} onClick={()=>startMotion('idle')}>Respiração</Button>
      <Button size="small" variant="outlined" disabled={reduced||auditing||motion==='attack'} aria-pressed={motion==='attack'} onClick={()=>startMotion('attack')}>Ataque</Button>
      <Button size="small" variant="outlined" disabled={reduced||auditing} aria-pressed={motion==='cultivate'} onClick={()=>startMotion('cultivate')}>{style==='murim'?'Cultivo':'Concentração'}</Button>
      <Button size="small" disabled={!motion||auditing} onClick={()=>setMotion(null)}>Parar animação</Button>
    </Box>
    {reduced&&<Typography variant="caption">Movimento reduzido: use as poses estáticas.</Typography>}
    <Box sx={{display:'flex',flexWrap:'wrap',gap:1,alignItems:'center'}} role="group" aria-label="Energia V3">
      <Typography variant="caption">{style==='murim'?'Qi dourado':'Mana azul'}</Typography>
      <Button size="small" disabled={auditing} aria-pressed={energy==='off'} onClick={()=>setEnergy('off')}>Sem aura</Button>
      <Button size="small" disabled={auditing} aria-pressed={energy==='low'} onClick={()=>setEnergy('low')}>Aura suave</Button>
      <Button size="small" disabled={auditing} aria-pressed={energy==='high'} onClick={()=>setEnergy('high')}>Aura intensa</Button>
    </Box>
    <Box sx={{display:'flex',flexWrap:'wrap',gap:1,alignItems:'center'}} role="group" aria-label="Qualidade gráfica V3">
      <TextField select disabled={auditing} size="small" label="Qualidade gráfica" value={quality} onChange={e=>{setMotion(null);setQuality(e.target.value as AvatarQuality)}}>
        {QUALITY_ORDER.map(q=><MenuItem key={q} value={q}>{QUALITY_LABELS[q]}</MenuItem>)}
      </TextField>
      <Button size="small" variant="outlined" disabled={auditing} aria-pressed={adaptive} onClick={()=>setAdaptive(v=>!v)}>Ajuste automático</Button>
      <Typography variant="caption">Limite: {QUALITY_BUDGETS[quality].toLocaleString('pt-BR')} triângulos</Typography>
    </Box>
    <Box component="details" sx={{p:1,border:1,borderColor:'divider',borderRadius:1}}>
      <Typography component="summary" variant="body2" sx={{cursor:'pointer'}}>Diagnóstico de desempenho</Typography>
      <Typography variant="caption" component="p">Mede 30 segundos de respiração com a qualidade atual, sem ajuste automático. Mantenha esta aba em primeiro plano. Nenhum dado é enviado.</Typography>
      {auditing?<Button size="small" onClick={()=>finishAudit(null)}>Cancelar medição</Button>:<Button size="small" disabled={reduced||metrics?.quality!==quality} onClick={startAudit}>Medir 30 segundos</Button>}
      {auditing&&<Typography role="status">Medição em andamento…</Typography>}
      {auditInterrupted&&<Typography variant="caption" component="p">Medição interrompida. Inicie novamente.</Typography>}
      {auditResult&&<Typography component="p" variant="caption" data-avatar-v3-audit={JSON.stringify(auditResult)}>
        {auditLabel} · {auditResult.medianFps} FPS mediano · p95 {auditResult.p95Ms} ms · {auditResult.frames} quadros · {auditResult.width}×{auditResult.height} px · {auditResult.drawCalls} chamadas de desenho · {auditResult.geometries} geometrias / {auditResult.textures} texturas no renderer (não são bytes de VRAM).
      </Typography>}
    </Box>
    <Button size="small" disabled={auditing} onClick={()=>stageRef.current?.scrollIntoView({block:'center',inline:'nearest',behavior:'auto'})}>Centralizar modelo 3D</Button>
    <AvatarError key={style+'-'+quality}>
      <Box ref={stageRef} className="avatar-v3-stage" sx={{maxWidth:680,mx:'auto',backgroundColor:'#15171d'}}>
        <Canvas frameloop="demand" dpr={1} camera={{position:[0,.99,3.8],fov:AVATAR_FOV,near:.01,far:30}}
          fallback={<Typography>WebGL indisponível.</Typography>}>
          <AvatarCamera view={view}/>
          <color attach="background" args={['#15171d']}/>
          <hemisphereLight args={['#e6edf9','#54483b',.95]}/>
          <directionalLight position={[3,4,4]} color="#fff0e1" intensity={2.1}/>
          <directionalLight position={[-3,2,3]} color="#d9e5f6" intensity={.85}/>
          <directionalLight position={[-3,2,-3]} color="#99baff" intensity={1.35}/>
          <Suspense fallback={null}><Model style={style} selected={selected} angle={angle} pose={pose} motion={motion} energy={energy} quality={quality} adaptive={adaptive&&!auditing} auditing={auditing} onAuditFinish={finishAudit} onDowngrade={()=>{setMotion(null);setQuality(nextLowerQuality)}} onMetrics={setMetrics} onFinished={()=>{setPose('guard');setMotion(null)}}/></Suspense>
        </Canvas>
      </Box>
    </AvatarError>
    <Typography role="status" data-avatar-v3-style={style} data-view={view} data-contact-shadow-triangles={CONTACT_SHADOW_TRIANGLES} data-quality={quality} data-loaded-quality={metrics?.quality??''} data-triangles={metrics?.quality===quality?metrics.triangles:0} data-bones={metrics?.bones??0} data-motion={motion??'stopped'} data-energy={energy} data-energy-triangles={metrics?.energyTriangles??0} data-energy-particles={metrics?.particles??0} data-pose-changed={metrics?.poseChanged??0}
      data-exposed-skin-regions={JSON.stringify(metrics?.exposedSkinRegions??{})} data-masked-skin-triangles={metrics?.maskedSkinTriangles??0} data-pbr-surfaces={JSON.stringify(metrics?.surfaceKinds??[])} data-texture-bytes={metrics?.textureBytes??0} data-uv-fallbacks={metrics?.uvFallbacks??0}
      data-visible-triangles={metrics?.visibleTriangles??0} data-equipment={JSON.stringify(metrics?.equipment??{})}
      data-families={JSON.stringify(metrics?.families??{})}>
      {metrics?.quality===quality?metrics.triangles.toLocaleString('pt-BR')+' triângulos no protótipo':'Carregando modelo V3…'}
    </Typography>
  </Box>
}
