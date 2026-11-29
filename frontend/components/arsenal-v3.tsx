'use client'

import { useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Collapse, MenuItem, Pagination, Stack, TextField, Typography } from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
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
  return <Stack spacing={2} component="section" aria-label="Arsenal V3">
    <Stack direction="row" alignItems="center" justifyContent="space-between"><Typography component="h1" variant="h5">Arsenal V3</Typography><IconButton aria-label="Configurações do Arsenal" aria-expanded={settingsOpen} aria-controls="arsenal-v3-settings" onClick={()=>setSettingsOpen(v=>!v)}>⚙</IconButton></Stack>
    <Alert severity="info">{data.rewardMode==='v3'?'Bônus V3 ativos nos próximos treinos.':'Modo clássico ativo; bônus V3 são prévias.'} Capas são apenas cosméticas no V3.</Alert>
    <Button variant="outlined" disabled={modeMutation.isPending||mutation.isPending} onClick={()=>setModeDialog(true)}>{data.rewardMode==='v3'?'Retornar bônus clássico':'Ativar bônus V3'}</Button>
    <Dialog open={modeDialog} onClose={()=>{if(!modeMutation.isPending)setModeDialog(false)}}>
      <DialogTitle>Alterar bônus dos próximos treinos?</DialogTitle>
      <DialogContent><Typography>{data.rewardMode==='v3'?'Voltar aos bônus dos quatro slots clássicos.':'Usar somente os cinco slots V3 e seus conjuntos. Capas não concedem bônus no V3.'} A troca não apaga itens, moedas ou histórico e pode ser revertida.</Typography>
        {modeMutation.isError&&<Alert severity="error">{errorMessage(modeMutation.error)}</Alert>}
      </DialogContent>
      <DialogActions><Button disabled={modeMutation.isPending} onClick={()=>setModeDialog(false)}>Cancelar</Button><Button disabled={modeMutation.isPending} onClick={()=>modeMutation.mutate(data.rewardMode==='v3'?'legacy':'v3')}>Confirmar alteração</Button></DialogActions>
    </Dialog>
    <Typography>{number.format(data.coins)} moedas · 250 equipamentos + 26 capas</Typography>
    <Collapse in={settingsOpen}><Box id="arsenal-v3-settings" sx={{display:'grid',gridTemplateColumns:{xs:'1fr',sm:'1fr 1fr'},gap:1,py:1}}>
      <TextField select size="small" label="Personagem V3" value={style} onChange={e=>{setStyle(e.target.value==='cacador'?'cacador':'murim');setPage(1)}}>
        <MenuItem value="murim">Murim</MenuItem><MenuItem value="cacador">Caçador</MenuItem>
      </TextField>
      <Button variant="outlined" aria-pressed={mixed} onClick={()=>{setMixed(v=>!v);setPage(1)}}>Equipamentos dos dois mundos</Button>
    </Box></Collapse>
    <Box sx={{display:"grid",gridTemplateColumns:{xs:"minmax(0,1fr)",md:"minmax(0,2fr) minmax(0,1fr)"},gap:2,alignItems:"start"}}><Stack spacing={1} sx={{minWidth:0,p:2,border:1,borderColor:"divider",bgcolor:"background.paper"}}>
    <Button variant="outlined" aria-pressed={showModel} onClick={()=>setShowModel(v=>!v)}>{showModel?'Fechar modelo 3D V3':'Abrir modelo 3D V3'}</Button>
    {showModel&&<AvatarV3Preview key={style} style={style} selected={selected}/>}
    </Stack><Box component="section" aria-label="Equipamentos V3 ativos" sx={{display:'grid',gridTemplateColumns:{xs:'1fr 1fr',md:'repeat(2,minmax(0,1fr))'},gap:1}}>
      {Object.entries(slots).map(([key,label])=><Box key={key} sx={{p:1,border:1,borderColor:'divider'}}>
        <Typography variant="caption">{label}</Typography>
        <Typography>{selected.find(x=>x.slot===key)?.name??'Vazio'}</Typography>
      </Box>)}
    </Box>
    </Box>
    <Typography component="p" role="status">{data.rewardMode==='v3'?'Bônus ativos':'Prévia de bônus'}: +{data.preview.bonuses.xpBonusPercent??0}% XP · +{data.preview.bonuses.coinBonusPercent??0}% moedas · +{data.preview.bonuses.bossDamageBonusPercent??0}% chefes</Typography>
    <Box sx={{display:'grid',gridTemplateColumns:{xs:'1fr',sm:'1fr 1fr'},gap:1}}>
      <TextField size="small" label="Buscar equipamento V3" value={search} onChange={e=>change(setSearch,e.target.value)}/>
      <TextField select size="small" label="Slot V3" value={slot} onChange={e=>change(setSlot,e.target.value)}>
        <MenuItem value="all">Cinco slots principais</MenuItem>{Object.entries(slots).map(([k,v])=><MenuItem key={k} value={k}>{v}</MenuItem>)}
      </TextField>
      <TextField select size="small" label="Trilha V3" value={track} onChange={e=>change(setTrack,e.target.value)}>
        <MenuItem value="all">Todas</MenuItem>{Object.entries(tracks).map(([k,v])=><MenuItem key={k} value={k}>{v}</MenuItem>)}
      </TextField>
      <TextField select size="small" label="Raridade V3" value={rarity} onChange={e=>change(setRarity,e.target.value)}>
        <MenuItem value="all">Todas</MenuItem>{Object.entries(rarities).map(([k,v])=><MenuItem key={k} value={k}>{v}</MenuItem>)}
      </TextField>
      <Button aria-pressed={owned} onClick={()=>{setOwned(v=>!v);setPage(1)}}>Somente adquiridos</Button>
      <Button onClick={()=>{setSearch('');setSlot('all');setTrack('all');setRarity('all');setOwned(false);setPage(1)}}>Limpar filtros V3</Button>
    </Box>
    {mutation.isError&&<Alert severity="error">{errorMessage(mutation.error)}</Alert>}
    {mutation.isSuccess&&<Typography role="status">Arsenal V3 atualizado.</Typography>}
    <Typography role="status">{filtered.length} de {slot==='cosmetico_capa'?26:250} equipamentos</Typography>
    <Box sx={{display:'grid',gridTemplateColumns:{xs:'1fr',sm:'repeat(2,minmax(0,1fr))',lg:'repeat(3,minmax(0,1fr))'},gap:1}}>
      {visible.map(item=><Stack component="article" aria-label={item.name} spacing={1} key={item.id} sx={{p:1.5,border:1,borderColor:'divider',minWidth:0}}>
        <Typography component="h2" variant="subtitle1">{item.name}</Typography>
        <Stack direction="row" flexWrap="wrap" gap={.5}><Chip size="small" label={slots[item.slot]}/><Chip size="small" label={rarities[item.rarity]}/><Chip size="small" label={tracks[item.track]}/></Stack>
        <Typography variant="body2">{item.powerBonusLabel} · {item.priceCoins===0?'Gratuito':number.format(item.priceCoins)+' moedas'}</Typography>
        <Typography variant="caption">{item.owned?'Adquirido':item.unlocked?'Desbloqueado':'Requisito pendente'}</Typography>
        <Button variant="outlined" disabled={mutation.isPending||modeMutation.isPending||(!item.owned&&(!item.unlocked||data.coins<item.priceCoins))}
          onClick={()=>mutation.mutate({id:item.id,action:item.equipped?'unequip':item.owned?'equip':'buy'})}>
          {item.equipped?'Desequipar':item.owned?'Equipar':item.acquisition==='reward'?'Resgatar recompensa':'Comprar'}
        </Button>
      </Stack>)}
    </Box>
    {filtered.length===0&&<Typography>Nenhum equipamento encontrado.</Typography>}
    <Pagination count={Math.max(1,Math.ceil(filtered.length/PAGE_SIZE))} page={currentPage} onChange={(_,v)=>setPage(v)} />
  </Stack>
}
