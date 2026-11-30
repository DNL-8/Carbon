'use client'

import { useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { Alert } from './ui/alert'
import { AppIcon } from './ui/app-icon'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Badge } from './ui/badge'
import { NativeSelect } from './ui/native-select'
import { Pagination } from './ui/pagination'
import { Dialog, DialogActions, DialogContent, DialogTitle, DialogDescription } from './ui/dialog'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from '../lib/zod'
import { api, number, read } from '../lib/api'
import { errorMessage } from '../lib/auth'
import type { AvatarPreferences } from '../lib/avatar-preferences'
import { refreshRpg } from '../lib/rpg-api'
import type { components } from '../lib/api.generated'

const slots = { elmo: 'Elmo', peitoral: 'Peitoral', calca: 'Calça', botas: 'Botas', arma: 'Arma', cosmetico_capa: 'Capa cosmética' }
const rarities = { comum: 'Comum', incomum: 'Incomum', raro: 'Raro', epico: 'Épico', lendario: 'Lendário', mitico: 'Mítico', divino: 'Divino' }
const tracks = { murim: 'Murim', cacador: 'Caçador', universal: 'Universal' }
const slotSchema = z.enum(['elmo','peitoral','calca','botas','arma','cosmetico_capa'])
const raritySchema = z.enum(['comum','incomum','raro','epico','lendario','mitico','divino'])
const trackSchema = z.enum(['murim','cacador','universal'])
const itemSchema = z.object({
  id:z.string(),name:z.string(),slot:slotSchema,track:trackSchema,rarity:raritySchema,
  familyId:z.string().nullable(),setId:z.string(),priceCoins:z.number().int().nonnegative(),
  acquisition:z.enum(['starter','reward','purchase']),requirement:z.record(z.string(),z.union([z.string(),z.number()])),
  powerBonusLabel:z.string(),owned:z.boolean(),equipped:z.boolean(),unlocked:z.boolean(),
})
const resultSchema = z.object({
  version:z.literal(3),rewardMode:z.enum(['legacy','v3']),coins:z.number(),
  items:z.array(itemSchema),equipped:z.record(z.string(),z.string().nullable()),
  preview:z.object({bonuses:z.record(z.string(),z.number()),activeSets:z.array(z.object({
    id:z.string(),equippedCount:z.number(),threshold:z.union([z.literal(2),z.literal(4)]),
  })),cosmeticCape:z.string().nullable()}),
})
export type ArsenalV3Data = z.infer<typeof resultSchema>
export type ArsenalV3Item = z.infer<typeof itemSchema>
type Action = components['schemas']['ArmoryV3Action']

export function useArsenalV3(owner: string) {
  return useQuery({queryKey:['arsenal-v3',owner],retry:false,queryFn:async()=>read(await api.GET('/api/arsenal/v3'),resultSchema)})
}

const normalized = (value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const PAGE_SIZE=24
const AvatarV3Preview=dynamic(()=>import('./avatar-v3-preview').then(m=>m.AvatarV3Preview),{ssr:false,loading:()=> <p role="status">Carregando visualizador 3D…</p>})
export function ArsenalV3({owner,data,preferences}: {owner:string;data:ArsenalV3Data;preferences:AvatarPreferences}) {
  const client=useQueryClient()
  const [search,setSearch]=useState('')
  const [slot,setSlot]=useState('all')
  const [track,setTrack]=useState('all')
  const [rarity,setRarity]=useState('all')
  const [owned,setOwned]=useState(false)
  const [page,setPage]=useState(1)
  const [style,setStyle]=useState<'murim'|'cacador'>(preferences.style==='cacador'?'cacador':'murim')
  const [mixed,setMixed]=useState(preferences.mixed)
  const [showModel,setShowModel]=useState(false)
  const [modeDialog,setModeDialog]=useState(false)
  const modeOpener=useRef<HTMLButtonElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const [settingsOpen,setSettingsOpen]=useState(false)
  const mutation=useMutation({
    mutationFn:async(body:Action)=>read(await api.POST('/api/arsenal/v3',{body,headers:{'X-Murim-Owner':owner}}),z.object({id:z.string()})),
    onSuccess:async()=>{await Promise.all([client.invalidateQueries({queryKey:['arsenal-v3',owner]}),refreshRpg(client,'arsenal','loadouts')])},
  })
  const modeMutation=useMutation({
    mutationFn:async(mode:'legacy'|'v3')=>read(await api.POST('/api/arsenal/v3/mode',{body:{mode},headers:{'X-Murim-Owner':owner}}),z.object({mode:z.enum(['legacy','v3'])})),
    onSuccess:async()=>{setModeDialog(false);await Promise.all([client.invalidateQueries({queryKey:['arsenal-v3',owner]}),refreshRpg(client,'arsenal','loadouts')])},
  })
  const selected=useMemo(()=>data.items.filter(item=>item.equipped),[data.items])
  const filtered=data.items.filter(item=>(slot==='all'?item.slot!=='cosmetico_capa':slot===item.slot)
    &&(track==='all'||track===item.track)&&(rarity==='all'||rarity===item.rarity)
    &&(mixed||item.track==='universal'||item.track===style)
    &&(!owned||item.owned)&&normalized(item.name).includes(normalized(search.trim())))
  const currentPage=Math.min(page,Math.max(1,Math.ceil(filtered.length/PAGE_SIZE)))
  const visible=filtered.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE)
  const change=(setter:(v:string)=>void,value:string)=>{setter(value);setPage(1)}
  return <section className="view arsenal-v3-view" aria-label="Arsenal V3">
    <header className="between"><h1 ref={heading} tabIndex={-1}>Arsenal V3</h1><Button size="icon" variant="ghost" aria-label="Configurações do Arsenal" aria-expanded={settingsOpen} aria-controls="arsenal-v3-settings" onClick={()=>setSettingsOpen(v=>!v)}><AppIcon name="settings" size={22} /></Button></header>
    <Alert severity="info">{data.rewardMode==='v3'?'Bônus V3 ativos nos próximos treinos.':'Modo clássico ativo; bônus V3 são prévias.'} Capas são apenas cosméticas no V3.</Alert>
    <Button variant="outline" disabled={modeMutation.isPending||mutation.isPending} onClick={event=>{modeOpener.current=event.currentTarget;setModeDialog(true)}}>{data.rewardMode==='v3'?'Retornar bônus clássico':'Ativar bônus V3'}</Button>
    <Dialog open={modeDialog} onOpenChange={open=>{if(!open&&!modeMutation.isPending)setModeDialog(false)}}>
      <DialogContent onEscapeKeyDown={event=>{if(modeMutation.isPending)event.preventDefault()}}
        onInteractOutside={event=>{if(modeMutation.isPending)event.preventDefault()}}
        onCloseAutoFocus={event=>{event.preventDefault();const opener=modeOpener.current;if(opener?.isConnected&&!opener.disabled)opener.focus();else heading.current?.focus()}}>
        <DialogTitle>Alterar bônus dos próximos treinos?</DialogTitle>
        <DialogDescription>{data.rewardMode==='v3'?'Voltar aos bônus dos quatro slots clássicos.':'Usar somente os cinco slots V3 e seus conjuntos. Capas não concedem bônus no V3.'} A troca não apaga itens, moedas ou histórico e pode ser revertida.</DialogDescription>
        {modeMutation.isError&&<Alert severity="error">{errorMessage(modeMutation.error)}</Alert>}
        <DialogActions><Button variant="ghost" disabled={modeMutation.isPending} onClick={()=>setModeDialog(false)}>Cancelar</Button><Button disabled={modeMutation.isPending} onClick={()=>modeMutation.mutate(data.rewardMode==='v3'?'legacy':'v3')}>Confirmar alteração</Button></DialogActions>
      </DialogContent>
    </Dialog>
    <p>{number.format(data.coins)} moedas · 250 equipamentos + 26 capas</p>
    <div id="arsenal-v3-settings" hidden={!settingsOpen} className="arsenal-v3-filters">
      <label className="profile-field">Personagem V3<NativeSelect value={style} onChange={e=>{setStyle(e.target.value==='cacador'?'cacador':'murim');setPage(1)}}>
        <option value="murim">Murim</option><option value="cacador">Caçador</option>
      </NativeSelect></label>
      <Button variant="outline" aria-pressed={mixed} onClick={()=>{setMixed(v=>!v);setPage(1)}}>Equipamentos dos dois mundos</Button>
    </div>
    <div className="arsenal-v3-layout"><div className="surface overview">
      <Button variant="outline" aria-pressed={showModel} onClick={()=>setShowModel(v=>!v)}>{showModel?'Fechar modelo 3D V3':'Abrir modelo 3D V3'}</Button>
      {showModel&&<AvatarV3Preview key={style} style={style} selected={selected}/>}
    </div><section aria-label="Equipamentos V3 ativos" className="arsenal-v3-slots">
      {Object.entries(slots).map(([key,label])=><div key={key} className="surface inset arsenal-v3-slot">
        <small>{label}</small><p>{selected.find(x=>x.slot===key)?.name??'Vazio'}</p>
      </div>)}
    </section></div>
    <p role="status">{data.rewardMode==='v3'?'Bônus ativos':'Prévia de bônus'}: +{data.preview.bonuses.xpBonusPercent??0}% XP · +{data.preview.bonuses.coinBonusPercent??0}% moedas · +{data.preview.bonuses.bossDamageBonusPercent??0}% chefes</p>
    <div className="arsenal-v3-filters surface">
      <label className="profile-field">Buscar equipamento V3<Input value={search} onChange={e=>change(setSearch,e.target.value)}/></label>
      <label className="profile-field">Slot V3<NativeSelect value={slot} onChange={e=>change(setSlot,e.target.value)}>
        <option value="all">Cinco slots principais</option>{Object.entries(slots).map(([k,v])=><option key={k} value={k}>{v}</option>)}
      </NativeSelect></label>
      <label className="profile-field">Trilha V3<NativeSelect value={track} onChange={e=>change(setTrack,e.target.value)}>
        <option value="all">Todas</option>{Object.entries(tracks).map(([k,v])=><option key={k} value={k}>{v}</option>)}
      </NativeSelect></label>
      <label className="profile-field">Raridade V3<NativeSelect value={rarity} onChange={e=>change(setRarity,e.target.value)}>
        <option value="all">Todas</option>{Object.entries(rarities).map(([k,v])=><option key={k} value={k}>{v}</option>)}
      </NativeSelect></label>
      <Button variant="outline" aria-pressed={owned} onClick={()=>{setOwned(v=>!v);setPage(1)}}>Somente adquiridos</Button>
      <Button variant="outline" onClick={()=>{setSearch('');setSlot('all');setTrack('all');setRarity('all');setOwned(false);setPage(1)}}>Limpar filtros V3</Button>
    </div>
    {mutation.isError&&<Alert severity="error">{errorMessage(mutation.error)}</Alert>}
    {mutation.isSuccess&&<p role="status">Arsenal V3 atualizado.</p>}
    <p role="status">{filtered.length} de {slot==='cosmetico_capa'?26:250} equipamentos</p>
    <div className="arsenal-v3-cards">
      {visible.map(item=><article aria-label={item.name} key={item.id} className="surface workout-card">
        <h2>{item.name}</h2>
        <div className="row"><Badge>{slots[item.slot]}</Badge><Badge>{rarities[item.rarity]}</Badge><Badge>{tracks[item.track]}</Badge></div>
        <p>{item.powerBonusLabel} · {item.priceCoins===0?'Gratuito':number.format(item.priceCoins)+' moedas'}</p>
        <small>{item.owned?'Adquirido':item.unlocked?'Desbloqueado':'Requisito pendente'}</small>
        <Button variant="outline" disabled={mutation.isPending||modeMutation.isPending||(!item.owned&&(!item.unlocked||data.coins<item.priceCoins))}
          onClick={()=>mutation.mutate({id:item.id,action:item.equipped?'unequip':item.owned?'equip':'buy'})}>
          {item.equipped?'Desequipar':item.owned?'Equipar':item.acquisition==='reward'?'Resgatar recompensa':'Comprar'}
        </Button>
      </article>)}
    </div>
    {filtered.length===0&&<p>Nenhum equipamento encontrado.</p>}
    <Pagination count={Math.max(1,Math.ceil(filtered.length/PAGE_SIZE))} page={currentPage} onChange={setPage} />
  </section>
}
