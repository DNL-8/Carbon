'use client'

import { useRef, useState } from 'react'
import { Alert } from './ui/alert'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Dialog, DialogActions, DialogContent, DialogTitle, DialogDescription } from './ui/dialog'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { WeightChart } from './ui/health-charts'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from '../lib/zod'
import { computeBmiSummary } from '../../src/utils/rpgLogic'
import type { ProfileInput } from '../shared/training'
import { api, dashboardResult, read } from '../lib/api'
import { errorMessage } from '../lib/auth'
import { formatDay, formatMetric } from '../lib/health-api'
import { refreshRpg } from '../lib/rpg-api'

const schema = z.object({ dateKey: z.iso.date('Informe a data.'), kg: z.number().min(20, 'Informe um peso entre 20 e 500 kg.').max(500, 'Informe um peso entre 20 e 500 kg.') })

export function Weight({ stats, profile, onProfile }: { stats: z.infer<typeof dashboardResult>; profile?: ProfileInput | null; onProfile: () => void }) {
  const client = useQueryClient()
  const { weights, today } = stats
  const current = weights[0]?.kg ?? profile?.weightKg ?? null
  const bmi = computeBmiSummary(profile?.heightCm, current)
  const delta = weights.length > 1 ? weights[0].kg - weights[1].kg : null
  const days = [...weights].reverse()
  const min = Math.min(...days.map(item => item.kg))
  const max = Math.max(...days.map(item => item.kg))
  const padding = days.length ? Math.max(1, (max - min) * 0.15) : 1
  const [deleteDay, setDeleteDay] = useState<string>()
  const deleteOpener = useRef<HTMLButtonElement>(null)
  const weightHeading = useRef<HTMLHeadingElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [message, setMessage] = useState('')
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { dateKey: today, kg: current ?? undefined } })
  const selectedDay = form.watch('dateKey')
  const highlighted = days.find(point => point.dateKey === selectedDay) ?? days.at(-1)
  const { ref: dateRef, ...dateInput } = form.register('dateKey')
  const { ref: kgRef, ...kgInput } = form.register('kg', { valueAsNumber: true })
  const mutation = useMutation({
    mutationFn: async (input: z.infer<typeof schema> | { dateKey: string }) => {
      if ('kg' in input) read(await api.PUT('/api/saude/peso', { body: input }), z.object({ kg: z.number() }))
      else read(await api.DELETE('/api/saude/peso', { body: input }), z.object({ deleted: z.literal(true) }))
    },
    onSuccess: async (_, input) => {
      setMessage('kg' in input ? 'Peso registrado.' : 'Pesagem excluída.')
      setDeleteDay(undefined)
      await refreshRpg(client, 'missions')
    },
  })
  return <section className="surface overview" aria-labelledby="weight-title">
    <header className="between"><div><h2 id="weight-title" ref={weightHeading} tabIndex={-1}>Peso corporal e evolução física</h2><p>Registre e acompanhe suas pesagens.</p></div>
      {delta !== null && <small className="mono">{delta > 0 ? '+' : ''}{formatMetric(delta, 'kg')} vs. anterior</small>}
    </header>
    {message && <p className="green" role="status">{message}</p>}
    {mutation.error && !deleteDay && <Alert severity="error">{errorMessage(mutation.error)}</Alert>}
    <div className="rpg-grid">
      <div className="health-stack"><div className="stats-grid">
        <div className="surface inset metric"><p>Peso atual</p><strong className="mono">{formatMetric(current, 'kg')}</strong></div>
        <div className="surface inset metric"><p>IMC calculado</p><strong className="mono orange">{formatMetric(bmi?.bmi)}</strong>
          {bmi ? <p>{bmi.label}</p> : <Button variant="outline" onClick={onProfile}>Editar ficha</Button>}</div>
      </div>
      <form className="health-stack" noValidate onSubmit={form.handleSubmit(data => {
        if (data.dateKey > today) { form.setError('dateKey', { message: 'Informe uma data até hoje.' }, { shouldFocus: true }); return }
        setMessage(''); mutation.mutate(data)
      })}>
        <div className="stats-grid">
          <label className="profile-field" htmlFor="weight-date">Data da pesagem
            <Input {...dateInput} ref={dateRef} id="weight-date" type="date" max={today}
              aria-invalid={!!form.formState.errors.dateKey} aria-describedby={form.formState.errors.dateKey ? 'weight-date-error' : undefined} />
            {form.formState.errors.dateKey && <small id="weight-date-error" className="field-error">{form.formState.errors.dateKey.message}</small>}
          </label>
          <label className="profile-field" htmlFor="weight-kg">Peso (kg)
            <Input {...kgInput} ref={kgRef} id="weight-kg" type="number" defaultValue={current ?? ''} min={20} max={500} step="any"
              aria-invalid={!!form.formState.errors.kg} aria-describedby={form.formState.errors.kg ? 'weight-kg-error' : undefined} />
            {form.formState.errors.kg && <small id="weight-kg-error" className="field-error">{form.formState.errors.kg.message}</small>}
          </label>
        </div>
        <Button type="submit" variant="default" disabled={mutation.isPending}>Registrar peso</Button>
      </form></div>
      <div className="surface inset health-stack health-inset">
        <div className="between"><h3>Curva de evolução</h3>
          {highlighted && <small className="mono muted">{formatDay(highlighted.dateKey)} · {formatMetric(highlighted.kg, 'kg')}</small>}</div>
        {days.length > 0 && <div className="health-chart" role="group" aria-label="Evolução do peso ao longo do tempo">
          <WeightChart points={days} domain={[Math.max(0, min - padding), max + padding]} />
        </div>}
        <h3>Histórico de pesagens</h3>
        {!weights.length && <p>Registre sua primeira pesagem.</p>}
        <ul className="list">{(expanded ? weights : weights.slice(0, 3)).map(row => <li key={row.dateKey}>
          <Button variant="ghost" onClick={() => form.reset(row)} aria-label={'Editar pesagem de ' + formatDay(row.dateKey)}>{formatDay(row.dateKey)} · {formatMetric(row.kg, 'kg')}</Button>
          <Button variant="destructive" aria-label={'Excluir pesagem de ' + formatDay(row.dateKey)} onClick={event => { deleteOpener.current = event.currentTarget; mutation.reset(); setDeleteDay(row.dateKey) }} disabled={mutation.isPending}>Excluir</Button>
        </li>)}</ul>
        {weights.length > 3 && <Button variant="outline" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>{expanded ? 'Mostrar menos' : 'Ver histórico'}</Button>}
      </div>
    </div>
    <Dialog open={!!deleteDay} onOpenChange={open => { if (!open && !mutation.isPending) setDeleteDay(undefined) }}>
      <DialogContent onEscapeKeyDown={event => { if (mutation.isPending) event.preventDefault() }}
        onInteractOutside={event => { if (mutation.isPending) event.preventDefault() }}
        onCloseAutoFocus={event => { event.preventDefault(); const opener = deleteOpener.current; if (opener?.isConnected && !opener.disabled) opener.focus(); else weightHeading.current?.focus() }}>
        <DialogTitle>Excluir pesagem?</DialogTitle>
        <DialogDescription>{deleteDay ? 'Remover o registro de ' + formatDay(deleteDay) + '?' : 'Confirme a exclusão.'}</DialogDescription>
        {mutation.error && <Alert severity="error">{errorMessage(mutation.error)}</Alert>}
        <DialogActions><Button variant="ghost" onClick={() => setDeleteDay(undefined)} disabled={mutation.isPending}>Cancelar</Button>
          <Button variant="destructive" onClick={() => { if (deleteDay) mutation.mutate({ dateKey: deleteDay }) }} disabled={mutation.isPending}>Confirmar exclusão</Button></DialogActions>
      </DialogContent>
    </Dialog>
  </section>
}
