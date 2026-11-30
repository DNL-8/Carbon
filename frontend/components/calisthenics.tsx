'use client'

import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { errorMessage } from '../lib/auth'
import { claimMilestone, loadCalisthenics, loadMilestones, ranks, saveAttempt, type Attempt } from '../lib/calisthenics-api'
import { refreshRpg } from '../lib/rpg-api'
import { Alert } from './ui/alert'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Input } from './ui/input'

const labels = { push: 'Empurrar', pull: 'Puxar', legs: 'Pernas', core: 'Core', balance: 'Equilíbrio' }
const unitLabel = (unit: Attempt['unit']) => unit === 'seconds' ? 'segundos' : 'repetições'

export function Calisthenics({ owner }: { owner: string }) {
  const client = useQueryClient()
  const [open, setOpen] = useState(false)
  const [rank, setRank] = useState<(typeof ranks)[number]>('F')
  const [selectedId, setSelectedId] = useState('')
  const [value, setValue] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState<Attempt | null>(null)
  const sending = useRef(false)
  const queryKey = ['calisthenics', owner] as const
  const query = useQuery({ queryKey, queryFn: loadCalisthenics, enabled: open })
  const rewardKey = ['calisthenics-rewards', owner] as const
  const rewards = useQuery({ queryKey: rewardKey, queryFn: loadMilestones, enabled: open })
  const claim = useMutation({
    mutationFn: (skillId: string) => claimMilestone(owner, skillId),
    onSuccess: async result => {
      setMessage(result.earnedXp > 0 ? 'Recompensa resgatada: +' + result.earnedXp + ' XP.' : 'Recompensa já resgatada.')
      await Promise.all([client.invalidateQueries({ queryKey: rewardKey }), refreshRpg(client, 'arsenal')])
    },
  })
  const mutation = useMutation({
    mutationFn: (body: Attempt) => saveAttempt(owner, body),
    onSuccess: async result => {
      setPending(null)
      setValue('')
      setMessage('Tentativa registrada.')
      client.setQueryData(queryKey, (previous: typeof query.data) => {
        if (!previous) return previous
        const record = previous.records.find(row => row.skillId === result.skillId && row.unit === result.unit)
        // Count only from the server after a replay; update the maximum immediately.
        return { ...previous, records: record ? previous.records.map(row => row === record
          ? { ...row, bestValue: Math.max(row.bestValue, result.value) } : row)
          : [...previous.records, { skillId: result.skillId, unit: result.unit, bestValue: result.value, attempts: 1 }] }
      })
      await Promise.all([client.invalidateQueries({ queryKey }), client.invalidateQueries({ queryKey: rewardKey })])
    },
    onSettled: () => { sending.current = false },
  })
  const skills = query.data?.skills ?? []
  const records = query.data?.records ?? []
  const selected = skills.find(skill => skill.id === selectedId)
  const achieved = (id: string) => {
    const skill = skills.find(item => item.id === id)
    return !!skill && records.some(record => record.skillId === id && record.unit === skill.unit && record.bestValue >= skill.target)
  }
  const busy = mutation.isPending || claim.isPending
  const amount = Number(value)
  const valid = value.trim() !== '' && Number.isInteger(amount) && amount >= 1 && amount <= 300

  function submit() {
    if (sending.current || (!pending && (!selected || !valid))) return
    const body = pending ?? (selected && { id: crypto.randomUUID(), skillId: selected.id, unit: selected.unit, value: amount })
    if (!body) return
    sending.current = true
    setMessage('')
    setPending(body)
    mutation.mutate(body)
  }

  return <section className="surface overview" aria-labelledby="calisthenics-heading">
    <div className="between"><h2 id="calisthenics-heading">Calistenia</h2>
      <Button variant="outline" aria-expanded={open} aria-controls="calisthenics-content"
        onClick={() => setOpen(current => !current)}>{open ? 'Ocultar habilidades' : 'Abrir árvore de habilidades'}</Button>
    </div>
    <div id="calisthenics-content" hidden={!open}>
      {open && <div className="editor-fields">
        <p className="muted">Metas pessoais por série. Os ranks são níveis do jogo, não avaliações de capacidade física. Progrida com controle e respeite seus limites.</p>
        {query.isPending && <p role="status">Carregando habilidades…</p>}
        {query.isError && <Alert severity="error" action={<Button onClick={() => void query.refetch()}>Tentar novamente</Button>}>{errorMessage(query.error)}</Alert>}
        {rewards.isError && <Alert severity="error" action={<Button onClick={() => void rewards.refetch()}>Atualizar recompensas</Button>}>{errorMessage(rewards.error)}</Alert>}
        {claim.error && <Alert severity="error">{errorMessage(claim.error)}</Alert>}
        {query.data && <>
          <p><strong className="orange">{skills.filter(skill => achieved(skill.id)).length}/{skills.length}</strong> metas atingidas</p>
          <div className="filter-row" role="group" aria-label="Rank da calistenia">
            {ranks.map(item => <Button key={item} variant={rank === item ? 'default' : 'outline'}
              disabled={busy || !!pending} aria-pressed={rank === item} onClick={() => {
                setRank(item); setSelectedId(''); setValue(''); setMessage(''); mutation.reset()
              }}>Rank {item}</Button>)}
          </div>
          <div className="workout-grid">
            {skills.filter(skill => skill.rank === rank).map(skill => {
              const best = records.find(record => record.skillId === skill.id && record.unit === skill.unit)
              const reward = rewards.data?.find(item => item.skillId === skill.id)
              const prerequisites = skill.prerequisites.map(id => skills.find(item => item.id === id)?.name ?? id)
              return <article key={skill.id} className="surface inset workout-card">
                <Badge>{labels[skill.family]}</Badge><h3>{skill.name}</h3>
                <p>Meta: {skill.target} {unitLabel(skill.unit)}</p>
                <p>Recorde: {best ? best.bestValue + ' ' + unitLabel(skill.unit) : 'Sem registro'}</p>
                <p className={achieved(skill.id) ? 'green' : 'muted'}>{achieved(skill.id) ? 'Meta atingida' : 'Meta em progresso'}</p>
                {prerequisites.length > 0 && <p className="muted">Preparação sugerida: {prerequisites.join(', ')}.</p>}
                <p>{skill.tip}</p>
                {reward && <><p className="orange">Recompensa única: {reward.xpReward} XP</p>
                  {reward.claimed ? <p className="green">Recompensa resgatada</p> : reward.eligible ?
                    <Button variant="success" disabled={busy || !!pending} onClick={() => { setMessage(''); claim.mutate(skill.id) }}
                      aria-label={'Resgatar XP: ' + skill.name}>Resgatar XP</Button> :
                    <p className="muted">Atinja a meta e os pré-requisitos para resgatar.</p>}
                </>}
                <Button variant={selectedId === skill.id ? 'default' : 'outline'} disabled={busy || !!pending}
                  aria-pressed={selectedId === skill.id} onClick={() => {
                    setSelectedId(skill.id); setValue(''); setMessage(''); mutation.reset()
                  }} aria-label={'Registrar série: ' + skill.name}>Registrar série</Button>
              </article>
            })}
          </div>
          {selected && <form className="surface inset workout-card" onSubmit={event => { event.preventDefault(); submit() }}>
            <h3>Registrar: {selected.name}</h3>
            <label className="profile-field" htmlFor="calisthenics-value">Valor em {unitLabel(selected.unit)}
              <Input id="calisthenics-value" type="number" min={1} max={300} step={1} required
                disabled={busy || !!pending} value={value} onChange={event => setValue(event.target.value)} />
            </label>
            {mutation.error && <Alert severity="error">{errorMessage(mutation.error)}. Tente novamente com os mesmos dados.</Alert>}
            <Button type="submit" disabled={busy || (!pending && !valid)}>{busy ? 'Registrando…' : pending ? 'Reenviar tentativa' : 'Salvar tentativa'}</Button>
            {pending && !busy && <Button variant="outline" onClick={() => {setPending(null); mutation.reset(); setMessage('Confira o recorde antes de registrar outra série.'); void query.refetch()}}>Consultar antes de novo registro</Button>}
          </form>}
          {message && <p role="status" className="green">{message}</p>}
          <p className="muted">Registre séries sem recompensa automática. Resgate o XP uma vez por habilidade após atingir a meta e os pré-requisitos. O Qi segue a progressão do personagem.</p>
        </>}
      </div>}
    </div>
  </section>
}
