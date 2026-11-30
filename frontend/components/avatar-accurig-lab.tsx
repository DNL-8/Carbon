'use client'

import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { Button } from './ui/button'
import { NativeSelect } from './ui/native-select'
import { Alert } from './ui/alert'
import { AccurigChestPicker } from './avatar-accurig-chest-picker'
import { readChestGLB, inspectChest, type ChestSelection } from '../lib/avatar-accurig-chest'
import { QUALITY_BUDGETS } from '../lib/avatar-v3-quality'
import { ACCURIG_MAX_BYTES, ACCURIG_CLIPS, assertLocalGLB, inspectAccurig, disposeAccurig, type AccurigClip } from '../lib/avatar-accurig-contract'
import { QUALITY_LABELS, QUALITY_ORDER, type AvatarQuality } from '../lib/avatar-v3-quality'
import { avatarFraming, AVATAR_FOV } from '../lib/avatar-v3-framing'
import type { StyleV3 } from '../lib/avatar-v3-visual'

type Loaded = { gltf: GLTF; metrics: ReturnType<typeof inspectAccurig> }
class LabError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <Alert severity="error">WebGL indisponível. Remova o modelo para tentar novamente.</Alert> : this.props.children }
}
type ChestStatus = {name:string;triangles:number;error:string}
function ChestAttachment({loaded,selection,onStatus}:{loaded:Loaded;selection:ChestSelection;onStatus:(value:ChestStatus|null)=>void}) {
  const invalidate=useThree(s=>s.invalidate)
  useEffect(()=>{
    let cancelled=false
    let owned:GLTF|undefined
    const attach=async()=>{
      try{
        const buffer=await readChestGLB(selection)
        if(cancelled)return
        owned=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buffer,'')
        if(cancelled){disposeAccurig(owned.scene);owned=undefined;return}
        const triangles=inspectChest(owned.scene,owned.animations)
        if(loaded.metrics.triangles+triangles>QUALITY_BUDGETS.high)throw new Error('Orçamento gráfico excedido.')
        const socket=loaded.metrics.sockets.get(selection.entry.socket)
        if(!socket)throw new Error('Socket do peitoral ausente.')
        socket.add(owned.scene)
        loaded.gltf.scene.updateWorldMatrix(true,true)
        onStatus({name:selection.family,triangles,error:''})
        invalidate()
      }catch(err){
        if(owned){owned.scene.removeFromParent();disposeAccurig(owned.scene);owned=undefined}
        if(!cancelled)onStatus({name:'',triangles:0,error:err instanceof Error?err.message:'Falha ao carregar peitoral.'})
      }
    }
    onStatus(null)
    void attach()
    return ()=>{cancelled=true;if(owned){owned.scene.removeFromParent();disposeAccurig(owned.scene);owned=undefined}invalidate()}
  },[loaded,selection,onStatus,invalidate])
  return null
}
function LabScene({ loaded, motion, angle, socket }: { loaded: Loaded; motion: AccurigClip | null; angle: number; socket: string }) {
  const mixer = useRef<THREE.AnimationMixer | null>(null)
  const marker = useRef<THREE.Mesh>(null)
  const invalidate = useThree(s => s.invalidate)
  const camera = useThree(s => s.camera)
  const width = useThree(s => s.size.width)
  const height = useThree(s => s.size.height)
  const playing = useRef(false)
  useEffect(() => {
    const framing = avatarFraming('full',width,height)
    camera.position.set(0,framing.targetY,framing.distance)
    camera.lookAt(0,framing.targetY,0)
    camera.updateMatrixWorld()
    invalidate()
  },[camera,width,height,invalidate])
  useEffect(() => {
    const m = new THREE.AnimationMixer(loaded.gltf.scene)
    mixer.current = m
    const clip = loaded.gltf.animations.find(c => c.name === motion)
    if (clip) {
      const action = m.clipAction(clip)
      if (motion === 'attack') { action.setLoop(THREE.LoopOnce,1); action.clampWhenFinished = true }
      action.play()
      m.setTime(0)
      playing.current = true
    }
    const finish = () => { playing.current = false; invalidate() }
    m.addEventListener('finished',finish)
    invalidate()
    return () => { playing.current = false; m.removeEventListener('finished',finish); m.stopAllAction(); m.uncacheRoot(loaded.gltf.scene); mixer.current = null; invalidate() }
  },[loaded,motion,invalidate])
  // R3F demand mode invalidates on group rotation and marker reconciliation.
  const point = useRef(new THREE.Vector3())
  useFrame((_,dt) => {
    if (playing.current) mixer.current?.update(Math.min(dt,.1))
    loaded.gltf.scene.updateWorldMatrix(true,true)
    const selected = loaded.metrics.sockets.get(socket)
    if (marker.current && selected && marker.current.parent) {
      selected.getWorldPosition(point.current)
      marker.current.parent.worldToLocal(point.current)
      marker.current.position.copy(point.current)
    }
    if (playing.current) invalidate()
  })
  return <group rotation={[0,angle,0]}>
    <primitive object={loaded.gltf.scene} dispose={null}/>
    {socket && <mesh key={socket} ref={marker}><sphereGeometry args={[.018,12,8]}/><meshBasicMaterial color="#ffbc55" depthTest={false}/></mesh>}
  </group>
}

export function AvatarAccurigLab() {
  const [style,setStyle] = useState<StyleV3>('murim')
  const [quality,setQuality] = useState<AvatarQuality>('high')
  const [file,setFile] = useState<File|null>(null)
  const [loaded,setLoaded] = useState<Loaded|null>(null)
  const [error,setError] = useState('')
  const [motion,setMotion] = useState<AccurigClip|null>(null)
  const [angle,setAngle] = useState(0)
  const [socket,setSocket] = useState('')
  const [reduced,setReduced] = useState(false)
  const [loading,setLoading] = useState(false)
  const [chest,setChest] = useState<ChestSelection|null>(null)
  const [chestStatus,setChestStatus] = useState<ChestStatus|null>(null)
  const input = useRef<HTMLInputElement>(null)
  const reset = () => { setChest(null);setChestStatus(null);setFile(null);setLoaded(null);setMotion(null);setSocket('');setError('');setLoading(false);if(input.current)input.current.value='' }
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => { setReduced(media.matches); if(media.matches)setMotion(null) }
    sync();media.addEventListener('change',sync)
    return () => media.removeEventListener('change',sync)
  },[])
  useEffect(() => {
    if (!file) return
    let cancelled = false
    let owned: GLTF|undefined
    const load = async () => {
      try {
        if (file.size > ACCURIG_MAX_BYTES) throw new Error('Arquivo maior que 20 MB.')
        const buffer = await file.arrayBuffer()
        assertLocalGLB(buffer)
        if (cancelled) return
        const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
        owned = await loader.parseAsync(buffer,'')
        if (cancelled) { disposeAccurig(owned.scene); owned=undefined; return }
        const metrics = inspectAccurig(owned.scene,owned.animations,style,quality)
        setLoaded({gltf:owned,metrics})
      } catch (e) {
        if (owned) { disposeAccurig(owned.scene); owned=undefined }
        if (!cancelled) setError(e instanceof Error?e.message:'Falha ao carregar GLB.')
      } finally { if (!cancelled) setLoading(false) }
    }
    void load()
    return () => { cancelled=true;if(owned){disposeAccurig(owned.scene);owned=undefined} }
  },[file,style,quality])
  return <section className="surface space-y-4 p-4" aria-label="Laboratório AccuRIG">
    <Alert severity="warning">Experimento local. Os arquivos não são enviados ao servidor. Equipamentos, inventário e produção não são alterados.</Alert>
    <label className="profile-field">Personagem<NativeSelect value={style} onChange={e=>{reset();setStyle(e.target.value as StyleV3)}}><option value="murim">Murim V12</option><option value="cacador">Caçador V7</option></NativeSelect></label>
    <label className="profile-field">Qualidade gráfica<NativeSelect value={quality} onChange={e=>{reset();setQuality(e.target.value as AvatarQuality)}}>{QUALITY_ORDER.map(q=><option key={q} value={q}>{QUALITY_LABELS[q]}</option>)}</NativeSelect></label>
    <label className="profile-field">Arquivo GLB local<input ref={input} type="file" accept=".glb,model/gltf-binary" onChange={e=>{const next=e.target.files?.[0];setChest(null);setChestStatus(null);setLoaded(null);setMotion(null);setSocket('');setError('');setLoading(Boolean(next));setFile(next??null)}}/></label>
    <Button variant="outline" onClick={reset}>Remover modelo</Button>
    {loading && <p role="status">Carregando GLB…</p>}
    {error && <Alert severity="error">{error}</Alert>}
    {loaded && <>
      <div className="avatar-control-group" role="group" aria-label="Animações AccuRIG">
        {ACCURIG_CLIPS.map(c=><Button key={c} variant="outline" disabled={reduced} aria-pressed={motion===c} onClick={()=>setMotion(c)}>{c==='idle'?'Respiração':c==='cultivate'?'Cultivo / concentração':'Ataque'}</Button>)}
        <Button variant="outline" onClick={()=>setMotion(null)}>Repouso</Button>
      </div>
      {reduced && <p>Movimento reduzido ativo; animações desabilitadas.</p>}
      <div className="avatar-control-group" role="group" aria-label="Câmera AccuRIG">
        <Button variant="outline" onClick={()=>setAngle(a=>a-Math.PI/4)}>Girar esquerda</Button>
        <Button variant="outline" onClick={()=>setAngle(0)}>Frente</Button>
        <Button variant="outline" onClick={()=>setAngle(a=>a+Math.PI/4)}>Girar direita</Button>
      </div>
      <label className="profile-field">Inspecionar socket (marcador, não equipamento)<NativeSelect value={socket} onChange={e=>setSocket(e.target.value)}><option value="">Nenhum</option>{[...loaded.metrics.sockets.keys()].map(s=><option key={s} value={s}>{s}</option>)}</NativeSelect></label>
      {quality==='high'?<AccurigChestPicker key={style} style={style} onSelection={setChest}/>:<p className="avatar-caption">Peitorais V13 disponíveis somente no perfil Alto durante a homologação.</p>}
      {chest&&chestStatus?.error&&<Alert severity="error">{chestStatus.error}</Alert>}
      {chest&&!chestStatus&&<p role="status">Verificando peitoral local…</p>}
      <LabError><div className="avatar-v3-stage carbon-avatar-stage">
        <Canvas frameloop="demand" dpr={1} camera={{position:[0,.99,3.8],fov:AVATAR_FOV,near:.01,far:30}} fallback={<p>WebGL indisponível.</p>}>
          <color attach="background" args={['#15171d']}/>
          <hemisphereLight args={['#e6edf9','#54483b',1.4]}/>
          <directionalLight position={[3,4,4]} intensity={2.1}/>
          <directionalLight position={[-3,2,3]} intensity={.85}/>
          <LabScene loaded={loaded} motion={motion} angle={angle} socket={socket}/>
          {quality==='high'&&chest&&<ChestAttachment loaded={loaded} selection={chest} onStatus={setChestStatus}/>}
        </Canvas>
      </div></LabError>
      {chest&&chestStatus?.name===chest.family&&!chestStatus.error&&<p role="status" data-accurig-chest={chestStatus.name}>Peitoral equipado: {chestStatus.name} · {(loaded.metrics.triangles+chestStatus.triangles).toLocaleString('pt-BR')} triângulos totais</p>}
      <p role="status">{loaded.metrics.triangles.toLocaleString('pt-BR')} triângulos · {loaded.metrics.bones} ossos · {loaded.metrics.sockets.size} sockets</p>
    </>}
  </section>
}
