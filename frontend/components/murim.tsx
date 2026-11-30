'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { m } from 'motion/react'
import { toast } from 'sonner'
import { Dialog, DialogActions, DialogContent, DialogTitle, DialogDescription } from './ui/dialog'
import { NativeSelect } from './ui/native-select'
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query'
import type { WorkoutTemplate } from '../../src/types/fitness'
import { calculateLevel, getLevelProgress } from '../../src/utils/rpgLogic'
import {
  api, ApiError, dashboardResult, date, historyResult, ledgerResult, number,
  profileResult, progressResult, read, workouts, type Reward,
} from '../lib/api'
import { authRequest, errorMessage, notifySessionChange } from '../lib/auth'
import { Catalog } from './catalog'
import { Alert } from './ui/alert'
import { Button } from './ui/button'
import { Progress } from './ui/progress'
import { Glyph } from './glyph'
import { AppIcon } from './ui/app-icon'
import { CustomWorkouts } from './custom-workouts'
import { Achievements, Missions } from './missions'
import { itemsResult, refreshRpg } from '../lib/rpg-api'
import { WarriorAvatar } from './warrior-avatar'
import { appearanceOptions, decodeAvatarPreferences, defaultAvatarPreferences, encodeAvatarPreferences, loadAvatarPreferences, resolveAvatarStyle, type AvatarPreferences } from '../lib/avatar-preferences'
import { Profile } from './profile'
import { Training } from './training'
import { PendingWorkouts } from './pending-workouts'
import { loadDraft, removeDraft, type WorkoutDraft } from '../lib/workout-draft'

const loadingModule = () => <p role="status">Carregando módulo…</p>
const AvatarGlbPreview = dynamic(() => import('./avatar-glb-preview').then(module => module.AvatarGlbPreview), { ssr: false })
const EMPTY_AVATAR_GEAR: never[] = []
const Health = dynamic(() => import('./health').then(module => module.Health), { loading: loadingModule })
const Arsenal = dynamic(() => import('./arsenal').then(module => module.Arsenal), { loading: loadingModule })
const Oracle = dynamic(() => import('./oracle').then(module => module.Oracle), { loading: loadingModule })
const Calisthenics = dynamic(() => import('./calisthenics').then(module => module.Calisthenics), { loading: loadingModule })

const navigation = [
  ['inicio', 'Início', 'home'], ['painel', 'Painel', 'dashboard'], ['treinar', 'Treinar', 'training'],
  ['arsenal', 'Arsenal', 'arsenal'], ['progresso', 'Saúde', 'health'], ['coach', 'Oráculo', 'oracle'], ['extrato', 'Extrato', 'ledger'], ['perfil', 'Perfil', 'profile'],
] as const
type View = (typeof navigation)[number][0]

const totals = (xp: number, coins: number) => <>{number.format(xp)} XP <span aria-hidden="true">·</span> {number.format(coins)} moedas</>

export function Murim({ owner }: { owner: string }) {
  const client = useQueryClient()
  const [view, setView] = useState<View>('inicio')
  const [active, setActive] = useState<WorkoutTemplate>()
  const [draft, setDraft] = useState<WorkoutDraft | null>(null)
  const [resume, setResume] = useState<WorkoutDraft | null>(null)
  const [receipt, setReceipt] = useState<{ name: string; reward: Reward }>()
  const [error, setError] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const [avatarSettings, setAvatarSettings] = useState(false)
  const [showHeroGlb, setShowHeroGlb] = useState(false)
  const [localAppearance, setLocalAppearance] = useState<AvatarPreferences>(defaultAvatarPreferences)
  const [avatarDraft, setAvatarDraft] = useState<AvatarPreferences>(defaultAvatarPreferences)
  const [avatarSaving, setAvatarSaving] = useState(false)
  const [previewWithoutHelmet, setPreviewWithoutHelmet] = useState(false)
  const [avatarError, setAvatarError] = useState('')
  useEffect(() => { setLocalAppearance(loadAvatarPreferences(owner)); setAvatarSettings(false); setShowHeroGlb(false); setAvatarError('') }, [owner])
  const main = useRef<HTMLElement>(null)
  const receiptHeading = useRef<HTMLHeadingElement>(null)
  const trigger = useRef<HTMLElement>(null)
  const avatarOpener = useRef<HTMLElement>(null)
  const profile = useQuery({ queryKey: ['hero'], queryFn: async () => read(await api.GET('/api/heroi'), profileResult) })
  const avatarPreferences = decodeAvatarPreferences(profile.data?.profile?.avatar) ?? localAppearance
  const ready = Boolean(profile.data?.profile)
  function openAvatarSettings() {
    avatarOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setAvatarDraft(avatarPreferences); setAvatarError(''); setPreviewWithoutHelmet(false); setAvatarSettings(true)
  }
  async function saveAvatarSettings() {
    setAvatarSaving(true); setAvatarError('')
    try {
      const current = read(await api.GET('/api/heroi'), profileResult).profile
      if (!current) throw new Error('Ficha indisponível.')
      const saved = read(await api.PUT('/api/heroi', { body: { ...current, avatar: encodeAvatarPreferences(avatarDraft) } }), profileResult)
      if (!saved.profile) throw new Error('Não foi possível salvar a aparência.')
      client.setQueryData(['hero'], saved)
      setAvatarSettings(false)
      toast.success('Aparência salva.', { id: 'avatar-appearance-saved' })
    } catch (cause) { setAvatarError(errorMessage(cause)) }
    finally { setAvatarSaving(false) }
  }
  const progress = useQuery({ queryKey: ['progress'], enabled: ready, queryFn: async () => read(await api.GET('/api/progresso'), progressResult) })
  const dashboard = useQuery({ queryKey: ['dashboard'], enabled: ready, queryFn: async () => read(await api.GET('/api/painel'), dashboardResult) })
  const catalog = useQuery({ queryKey: ['catalog'], enabled: ready && ['inicio', 'painel', 'treinar'].includes(view), queryFn: async () => read(await api.GET('/api/catalogo'), workouts) })
  const custom = useQuery({ queryKey: ['custom'], enabled: ready && view === 'treinar', queryFn: async () => read(await api.GET('/api/treinos/personalizados'), workouts) })
  const history = useQuery({ queryKey: ['history'], enabled: ready && (view === 'inicio' || view === 'painel'),
    queryFn: async () => read(await api.GET('/api/treinos/historico'), historyResult) })
  const ledger = useInfiniteQuery({
    queryKey: ['ledger'], enabled: ready && view === 'extrato', initialPageParam: undefined as number | undefined,
    queryFn: async ({ pageParam }) => read(await api.GET('/api/extrato', { params: { query: { cursor: pageParam } } }), ledgerResult),
    getNextPageParam: page => page.nextCursor ?? undefined,
  })
  const userQueries = [profile, progress, dashboard, custom, history, ledger]
  const sessionError = userQueries.some(query => query.error instanceof ApiError && [401, 403].includes(query.error.status))
  const gear = useQuery({ queryKey: ['arsenal'], enabled: ready, queryFn: async () => read(await api.GET('/api/arsenal'), itemsResult) })
  const editingStyle = resolveAvatarStyle(avatarDraft.style, gear.data)
  const metrics = progress.data
  const overview = dashboard.data
  const level = metrics ? getLevelProgress(metrics.xp) : undefined
  const receiptLevelUp = receipt ? calculateLevel(receipt.reward.xp) > calculateLevel(Math.max(0, receipt.reward.xp - receipt.reward.earnedXp)) : false

  useEffect(() => { setDraft(loadDraft(owner)) }, [owner])
  useEffect(() => { if (receipt) receiptHeading.current?.focus() }, [receipt])
  useEffect(() => {
    const fromQuery = () => {
      const tab = new URLSearchParams(window.location.search).get('tab')
      if (navigation.some(([value]) => value === tab)) setView(tab as View)
      else setView('inicio')
    }
    fromQuery()
    window.addEventListener('popstate', fromQuery)
    return () => window.removeEventListener('popstate', fromQuery)
  }, [])

  async function signOut() {
    setSigningOut(true); setError('')
    try {
      await authRequest('sign-out', {})
      client.clear()
      notifySessionChange()
      window.location.replace('/')
    } catch (cause) {
      setError(errorMessage(cause))
      setSigningOut(false)
    }
  }

  function navigate(tab: View) {
    setView(tab)
    const query = tab === 'inicio' ? '/' : '/?tab=' + tab
    window.history.pushState(null, '', query)
    window.scrollTo(0, 0)
    requestAnimationFrame(() => main.current?.focus())
  }

  function start(workout: WorkoutTemplate) {
    const existing = loadDraft(owner)
    if (existing) {
      setDraft(existing)
      setError('Retome ou descarte o treino em andamento antes de iniciar outro.')
      window.scrollTo(0, 0)
      return
    }
    setResume(null); setError('')
    if (document.activeElement instanceof HTMLElement) trigger.current = document.activeElement
    setReceipt(undefined); setActive(workout)
    window.scrollTo(0, 0)
  }

  function finish(reward: Reward) {
    if (!active) return
    setReceipt({ name: active.name, reward }); setActive(undefined); setResume(null); setDraft(loadDraft(owner))
    client.setQueryData(['progress'], metrics ? { ...metrics, xp: reward.xp, coins: reward.coins } : undefined)
    void refreshRpg(client, 'history', 'missions', 'achievements', 'arsenal')
    window.scrollTo(0, 0)
  }

  if (active) return <Training owner={owner} rank={metrics?.rank} realm={metrics?.realm} avatarStyle={avatarPreferences.style} appearances={avatarPreferences} workout={active} draft={resume} bonus={metrics?.bossDamageBonus ?? 0} level={metrics?.level} hp={metrics?.hp} gear={gear.data} onFinish={finish} onCancel={() => {
    setActive(undefined); setResume(null); setDraft(loadDraft(owner))
    requestAnimationFrame(() => {
      if (trigger.current?.isConnected) trigger.current.focus()
      else main.current?.focus()
    })
  }} />
  const signOutButton = <Button variant="ghost" disabled={signingOut} onClick={signOut}>{signingOut ? 'Saindo…' : 'Sair da conta'}</Button>
  if (sessionError) return <main className="profile-page"><section className="surface profile-card">
    <h1>Sessão encerrada</h1><p>Entre novamente para continuar.</p>
    {error && <Alert severity="error">{error}</Alert>}
    <Button variant="default" onClick={() => {client.clear(); window.location.replace('/')}}>Voltar ao login</Button>
  </section></main>

  if (!ready) return <main className="profile-page">
    {error && <Alert severity="error">{error}</Alert>}
    {profile.isPending ? <p role="status">Carregando ficha…</p> : profile.isError ?
      <section className="surface profile-card"><h1>Ficha de personagem</h1><Alert severity="error">Não foi possível carregar sua ficha.</Alert>
        <Button onClick={() => profile.refetch()}>Tentar novamente</Button>{signOutButton}</section> :
      <Profile onSave={value => client.setQueryData(['hero'], { profile: value })} onSignOut={signOut} />}
  </main>

  const choices = [...(custom.data ?? []), ...(catalog.data ?? [])]
  const menus = navigation.map(([id, label, icon]) => <Button asChild variant="ghost" key={id} className="menu-item"><a href={id === 'inicio' ? '/' : '/?tab=' + id}
    aria-current={view === id ? 'page' : undefined}
    onClick={event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault(); navigate(id)
    }}><AppIcon name={icon} />{label}</a></Button>)

  return <div className="shell">
    <a className="skip-link" href="#main-content">Pular para o conteúdo</a>
    <aside className="sidebar">
      <div className="brand"><span><Glyph name="bolt" /></span>Carbon · Murim</div>
      <div className="surface sidebar-progress">
        <div className="character">
          <WarriorAvatar avatarStyle={avatarPreferences.style} appearances={avatarPreferences} size={54} level={metrics?.level} hp={metrics?.hp} gear={gear.data} victory={receipt?.reward.bossDefeated} milestone={receiptLevelUp} resting={Boolean(draft)} />
          <div><strong>{profile.data?.profile?.name}</strong><p className="orange">Rank {metrics?.rank ?? '—'} · Nv. {metrics?.level ?? '—'}</p></div>
        </div>
        {metrics && <><p className="mono">{totals(metrics.xp, metrics.coins)}</p>
          <Progress value={level?.progressPercent ?? 0} aria-label="Progresso de experiência" />
          <p className="muted">{metrics.currentStreak} {metrics.currentStreak === 1 ? 'dia' : 'dias'} de sequência</p>
        </>}
      </div>
      <nav aria-label="Menu principal">{menus}</nav>
    </aside>
    <div className="shell-content">
      <header className="topbar"><strong>Carbon · Fitness RPG &amp; Saúde</strong><div className="row" style={{ flexWrap: 'nowrap' }}><Button size="icon" variant="ghost" aria-label="Personalizar personagem" title="Personalizar personagem" onClick={openAvatarSettings}><AppIcon name="settings" size={23} /></Button>{signOutButton}</div></header>
      <main id="main-content" ref={main} tabIndex={-1} className="content">
        {error && <Alert severity="error">{error}</Alert>}
        {draft && <section className="surface overview" aria-label="Treino em andamento">
          <h2>Treino em andamento</h2><p>{draft.workout.name} · {draft.sets.filter(set => set.completed).length} séries concluídas</p>
          <div className="row"><Button variant="default" onClick={() => {
            const current = loadDraft(owner)
            if (!current) { setDraft(null); return }
            setResume(current); setReceipt(undefined); setError(''); setActive(current.workout)
          }}>Retomar treino</Button><Button variant="destructive" onClick={() => {
            if (window.confirm('Descartar o treino em andamento? As séries não enviadas serão perdidas.')) {
              removeDraft(owner, draft.id); setDraft(loadDraft(owner)); setError('')
            }
          }}>Descartar rascunho</Button></div>
        </section>}
        <PendingWorkouts owner={owner} onSaved={(name, reward) => {
          setReceipt({ name, reward })
          void refreshRpg(client, 'history', 'missions', 'achievements', 'arsenal')
        }} />
        {receipt && <m.section className="surface receipt" aria-labelledby="receipt-title" initial={{ y: 6 }} animate={{ y: 0 }} transition={{ duration: 0.18, ease: 'easeOut' }}>
          <div className="between"><div><h2 id="receipt-title" ref={receiptHeading} tabIndex={-1}>Treino salvo</h2><p>{receipt.name}</p></div>
            <Button onClick={() => {setReceipt(undefined); main.current?.focus()}}>Fechar resumo</Button></div>
          <p>{receipt.reward.bossDefeated ? 'Chefe derrotado' : 'Chefe permaneceu ativo'}</p>
            <div className="stats-grid"><div className="surface inset"><p>Experiência</p><strong className="orange">+{number.format(receipt.reward.earnedXp)} XP</strong></div>
            <div className="surface inset"><p>Moedas</p><strong className="orange">+{number.format(receipt.reward.earnedCoins)}</strong></div></div>
        </m.section>}
        {view === 'treinar' && <>
          {(catalog.isError || custom.isError) && <Alert severity="error" action={<Button onClick={() => {void catalog.refetch(); if (ready) void custom.refetch()}}>Tentar novamente</Button>}>Não foi possível carregar todos os treinos.</Alert>}
          {catalog.isPending && <p role="status">Carregando treinos…</p>}
          <Calisthenics owner={owner} />
          {custom.data && <CustomWorkouts workouts={custom.data} />}
          {!catalog.isPending && <Catalog workouts={choices} onStart={start} />}
        </>}
        {(view === 'inicio' || view === 'painel') && <section className="view">
          <header className="view-heading avatar-heading"><div className="mobile-warrior"><WarriorAvatar avatarStyle={avatarPreferences.style} appearances={avatarPreferences} size={80} level={metrics?.level} hp={metrics?.hp} gear={gear.data} victory={receipt?.reward.bossDefeated} milestone={receiptLevelUp} resting={Boolean(draft)} /></div><h1>{view === 'inicio' ? 'Seu herói' : 'Painel de controle'}</h1>
            <p>{profile.data?.profile?.name} <span aria-hidden="true">·</span> {profile.data?.profile?.heroClass} {metrics && <>· <span className="green">{metrics.realm}</span></>}</p>
          </header>
          <section className="surface overview" aria-label="Visualização 3D do herói">
            <div className="between"><h2>Personagem</h2><Button variant="outline" aria-expanded={showHeroGlb} onClick={() => setShowHeroGlb(value => !value)}>{showHeroGlb ? 'Ocultar Avatar V2' : 'Exibir Avatar V2'}</Button></div>
            {showHeroGlb && <AvatarGlbPreview compact preferences={avatarPreferences} gear={gear.data ?? EMPTY_AVATAR_GEAR} rank={metrics?.rank} realm={metrics?.realm} />}
          </section>
          {(progress.isError || dashboard.isError) && <Alert severity="error" action={<Button onClick={() => {void progress.refetch(); void dashboard.refetch()}}>Tentar novamente</Button>}>Não foi possível carregar todo o progresso.</Alert>}
          {progress.isPending && <p role="status">Carregando progresso…</p>}
          {!draft && <section className="surface recommended">
            <div><h2>Treino em destaque</h2><p>{catalog.data?.[0]?.name ?? 'Abra o catálogo para escolher um treino.'}</p></div>
            <Button variant="default" onClick={() => catalog.data?.[0] ? start(catalog.data[0]) : navigate('treinar')}>{catalog.data?.[0] ? 'Iniciar treino' : 'Abrir catálogo'}</Button>
          </section>}
          {metrics && <div className="stats-grid status-totals">
            {[[number.format(metrics.xp) + ' XP', 'Experiência'], [number.format(metrics.coins), 'Moedas'], [String(metrics.hp), 'Pontos de vida']].map(([value, label]) =>
              <article className="surface metric" key={label}><p>{label}</p><strong className="orange mono">{value}</strong></article>)}
          </div>}
          {overview && <section className="surface overview"><h2>Atividade dos últimos 7 dias</h2>
            <ul className="week">{overview.days.map(day => <li key={day.dateKey}>
              <time dateTime={day.dateKey}>{day.dateKey.slice(-2)}/{day.dateKey.slice(5, 7)}</time><strong className={day.count ? 'orange' : 'muted'}>{day.count}</strong></li>)}</ul>
            <p>{overview.totalWorkouts} treinos · {overview.bossesDefeated} chefes derrotados · recorde de {overview.longestStreak} dias</p>
          </section>}
          <Missions />
          <Achievements />
          <section className="surface overview"><h2>Histórico de treinos</h2>
            {history.isPending && <p role="status">Carregando histórico…</p>}
            {history.isError && <Alert severity="error">Não foi possível carregar o histórico.</Alert>}
            {history.data && <>{history.data.history.length === 0 ? <p>Seus treinos salvos aparecerão aqui.</p> :
              <ul className="list">{history.data.history.map(item => <li key={item.id}><div><strong>{item.name}</strong><time dateTime={item.createdAt}>{date.format(new Date(item.createdAt))}</time></div><span className="orange">{totals(item.xp, item.coins)}</span></li>)}</ul>}</>}
          </section>
        </section>}
        {view === 'progresso' && <Health owner={owner} overview={overview} profile={profile.data?.profile} onProfile={() => navigate('perfil')} />}
        {view === 'coach' && <Oracle progress={metrics} overview={overview} />}
        {view === 'arsenal' && <Arsenal owner={owner} coins={metrics?.coins} heroName={profile.data?.profile?.name}
          rank={metrics?.rank} realm={metrics?.realm} preferences={avatarPreferences} onSettings={openAvatarSettings} onLedger={() => navigate('extrato')} />}
        {view === 'extrato' && <section className="view"><header className="view-heading"><h1>Extrato de recompensas</h1><p>Movimentações de XP e moedas do seu personagem.</p></header>
          <section className="surface overview" aria-label="Lançamentos do extrato">
            {ledger.isPending && <p role="status">Carregando extrato…</p>}
            {ledger.isError && <Alert severity="error" action={<Button onClick={() => ledger.refetch()}>Tentar novamente</Button>}>Não foi possível carregar o extrato.</Alert>}
            {ledger.data?.pages[0].entries.length === 0 && <p>Ainda não há movimentações.</p>}
            <ul className="list">{ledger.data?.pages.flatMap(page => page.entries).map(item => <li key={item.id}>
              <div><strong>{item.title}</strong><time dateTime={item.createdAt}>{date.format(new Date(item.createdAt))}</time></div>
              <div><strong className="orange">{item.xpDelta > 0 ? '+' : ''}{number.format(item.xpDelta)} XP · {item.coinDelta > 0 ? '+' : ''}{number.format(item.coinDelta)} moedas</strong>
                <p>Saldo: {totals(item.totalXp, item.goldCoins)}</p></div>
            </li>)}</ul>
            {ledger.hasNextPage && <Button disabled={ledger.isFetchingNextPage} onClick={() => ledger.fetchNextPage()}>Carregar mais</Button>}
          </section>
        </section>}
        {view === 'perfil' && profile.data?.profile && <Profile profile={profile.data.profile} onSave={value => {
          client.setQueryData(['hero'], { profile: value }); void client.invalidateQueries({ queryKey: ['dashboard'] }); navigate('inicio')
        }} onSignOut={signOut} />}
        {view === 'perfil' && <details className="surface overview"><summary>Créditos dos ícones</summary>
          <p>Solar por 480 Design — <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>; Health Icons — <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>; Battle gear e Crystal ball por Lorc — <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. SVGs via Iconify, adaptados para atributos SVG locais e cor do tema.</p>
          <p><a href="https://icon-sets.iconify.design/solar/">Solar</a> · <a href="https://healthicons.org/">Health Icons</a> · <a href="https://game-icons.net/1x1/lorc/battle-gear.html">Battle gear</a> · <a href="https://game-icons.net/1x1/lorc/crystal-ball.html">Crystal ball</a></p>
        </details>}
      </main>
    </div>
    <nav className="bottom-menu" aria-label="Menu principal móvel">{menus}</nav>
    <Dialog open={avatarSettings} onOpenChange={open => { if (!open && !avatarSaving) setAvatarSettings(false) }}>
      <DialogContent onEscapeKeyDown={event => { if (avatarSaving) event.preventDefault() }}
        onInteractOutside={event => { if (avatarSaving) event.preventDefault() }}
        onCloseAutoFocus={event => { event.preventDefault(); const opener = avatarOpener.current; if (opener?.isConnected) opener.focus(); else main.current?.focus() }}>
        <DialogTitle>Personalizar personagem</DialogTitle>
        <DialogDescription>Escolha a aparência e os equipamentos dos dois personagens.</DialogDescription>
        <fieldset className="avatar-style-options" disabled={avatarSaving}>
          <legend>Estilo do personagem</legend>
          {([['murim','Murim · artista marcial'],['cacador','Caçador · guerreiro tático'],['auto','Automático · pelo equipamento']] as const).map(([style,label]) =>
            <label className="carbon-check-label" key={style}>
              <input type="radio" name="avatar-style" value={style} checked={avatarDraft.style===style} onChange={() => setAvatarDraft(value => ({ ...value, style }))} />
              <span>{label}</span>
            </label>)}
        </fieldset>
        <label className="carbon-check-label"><input type="checkbox" role="switch" checked={avatarDraft.mixed} disabled={avatarSaving} onChange={event => { const mixed = event.target.checked; setAvatarDraft(value => ({ ...value, mixed })) }} /><span>Equipamentos dos dois mundos</span></label>
        <p className="muted">Ative para escolher peças de Murim e Caçador no mesmo catálogo. Desative para mostrar a trilha do personagem e os itens iniciais. As peças já equipadas e os bônus permanecem.</p>
        <div className="avatar-appearance-preview">
          <WarriorAvatar cameraControls size={180} avatarStyle={editingStyle} appearances={avatarDraft} gear={previewWithoutHelmet ? (gear.data??[]).filter(item => item.slot !== 'elmo') : gear.data} />
          <label className="carbon-check-label"><input type="checkbox" role="switch" checked={previewWithoutHelmet} disabled={avatarSaving} onChange={event => setPreviewWithoutHelmet(event.target.checked)} /><span>Visualizar sem elmo</span></label>
          <Button variant="outline" disabled={avatarSaving} onClick={() => setAvatarDraft(value => ({ ...value, [editingStyle]: { ...defaultAvatarPreferences[editingStyle] } }))}>Restaurar aparência deste personagem</Button>
        </div>
        <h3>Aparência de {editingStyle === 'murim' ? 'Murim' : 'Caçador'}</h3>
        <div className="profile-form">
          {([['hair','Cabelo'],['face','Rosto'],['skin','Tom de pele'],['hairColor','Cor do cabelo'],['energy','Cor da energia']] as const).map(([key,label]) =>
            <label className="profile-field" key={key}>{label}<NativeSelect value={avatarDraft[editingStyle][key]} disabled={avatarSaving}
              onChange={event => { const next = Number(event.target.value); setAvatarDraft(value => ({ ...value, [editingStyle]: { ...value[editingStyle], [key]: next } })) }}>
              {appearanceOptions[key].map((name,index) => <option key={name} value={index}>{name}</option>)}
            </NativeSelect></label>)}
        </div>
        <p className="muted">Cabelos e rosto podem ficar encobertos por elmos fechados. As duas aparências são independentes e salvas na sua conta.</p>
        {avatarError && <Alert severity="error">{avatarError}</Alert>}
        <DialogActions><Button variant="ghost" disabled={avatarSaving} onClick={() => setAvatarSettings(false)}>Cancelar</Button><Button disabled={avatarSaving} onClick={() => void saveAvatarSettings()}>{avatarSaving ? 'Salvando…' : 'Concluir'}</Button></DialogActions>
      </DialogContent>
    </Dialog>
  </div>
}
