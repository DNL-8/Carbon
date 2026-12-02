'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from './ui/button'
import { NativeSelect } from './ui/native-select'
import { Alert } from './ui/alert'
import { CHEST_FAMILIES, CHEST_MAX_BYTES, chestFilename, readChestManifest, type ChestFamily, type ChestManifest, type ChestSelection } from '../lib/avatar-accurig-chest'
import type { StyleV3 } from '../lib/avatar-v3-visual'

export function AccurigChestPicker({style,onSelection}:{style:StyleV3;onSelection:(value:ChestSelection|null)=>void}) {
  const [manifest,setManifest]=useState<ChestManifest|null>(null)
  const [files,setFiles]=useState<File[]>([])
  const [family,setFamily]=useState<ChestFamily|''>('')
  const [error,setError]=useState('')
  const manifestInput=useRef<HTMLInputElement>(null)
  const filesInput=useRef<HTMLInputElement>(null)
  const revision=useRef(0)
  const selection=useMemo(()=>{
    if (!manifest || !family) return null
    const name=chestFilename(style,family)
    const file=files.find(f=>f.name===name)
    return file ? {file,entry:manifest[name],style,family} : null
  },[manifest,files,style,family])
  useEffect(()=>{onSelection(selection);return ()=>onSelection(null)},[selection,onSelection])
  const clear=()=>{
    revision.current++
    setManifest(null);setFiles([]);setFamily('');setError('')
    if(manifestInput.current)manifestInput.current.value=''
    if(filesInput.current)filesInput.current.value=''
  }
  return <section className="surface inset space-y-3 p-3" aria-label="Peitorais AccuRIG V13">
    <p className="avatar-caption">Peças experimentais rígidas, validadas em poses amostradas do LOD Alto. Sem alteração de inventário. O manifesto local verifica integridade, não autoria.</p>
    <label className="profile-field">Manifesto V13<input ref={manifestInput} type="file" accept=".json,application/json" onChange={async e=>{
      const file=e.target.files?.[0],current=++revision.current
      setManifest(null);setFamily('');setError('')
      if(!file)return
      try{
        if(file.size>32_000)throw new Error('Manifesto excede 32 KB.')
        const next=readChestManifest(JSON.parse(await file.text()))
        if(current===revision.current)setManifest(next)
      }catch(err){if(current===revision.current)setError(err instanceof Error?err.message:'Manifesto inválido.')}
    }}/></label>
    <label className="profile-field">Arquivos dos peitorais V13<input ref={filesInput} type="file" multiple accept=".glb,model/gltf-binary" onChange={e=>{
      setFamily('');setError('')
      const chosen=Array.from(e.target.files??[])
      const validNames=new Set(CHEST_FAMILIES.map(f=>chestFilename(style,f)))
      if(chosen.length>24 || chosen.some(f=>f.size>CHEST_MAX_BYTES) || new Set(chosen.map(f=>f.name)).size!==chosen.length){setFiles([]);setError('Seleção inválida de peças.');return}
      setFiles(chosen.filter(f=>validNames.has(f.name)))
    }}/></label>
    <label className="profile-field">Peitoral experimental<NativeSelect value={family} disabled={!manifest||!files.length} onChange={e=>setFamily(e.target.value as ChestFamily|'')}>
      <option value="">Nenhum</option>
      {CHEST_FAMILIES.map(f=><option key={f} value={f} disabled={!files.some(x=>x.name===chestFilename(style,f))}>{f}</option>)}
    </NativeSelect></label>
    {error&&<Alert severity="error">{error}</Alert>}
    <Button variant="outline" onClick={()=>setFamily('')}>Desequipar peitoral</Button>{' '}
    <Button variant="outline" onClick={clear}>Limpar peças locais</Button>
  </section>
}
