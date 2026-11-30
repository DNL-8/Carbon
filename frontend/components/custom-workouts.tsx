'use client'

import { useRef, useState } from 'react'
import { Alert } from './ui/alert'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { NativeSelect } from './ui/native-select'
import { Textarea } from './ui/textarea'
import { Dialog, DialogActions, DialogContent, DialogTitle, DialogDescription } from './ui/dialog'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from '../lib/zod'
import type { WorkoutTemplate } from '../../src/types/fitness'
import { customWorkoutSchema, workoutTypes, type CustomWorkoutInput } from '../shared/training'
import { api, read, workoutResult } from '../lib/api'
import { errorMessage } from '../lib/auth'

const blank = (): CustomWorkoutInput => ({
  name: '', description: '', type: 'forca', durationMinutes: 30, exercises: [{ name: '', prescription: '' }],
})

const labels = { forca: 'Força', cardio: 'Cardio', hiit: 'HIIT', core: 'Abdômen', mobilidade: 'Mobilidade', corpo_inteiro: 'Corpo inteiro' }
const optionalNumber = (value: string) => value === '' ? undefined : Number(value)

export function CustomWorkouts({ workouts }: { workouts: WorkoutTemplate[] }) {
  const client = useQueryClient()
  const [selected, setSelected] = useState<WorkoutTemplate>()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [message, setMessage] = useState('')
  const draft = useRef<string>(null)
  const deleteOpener = useRef<HTMLButtonElement>(null)
  const editorHeading = useRef<HTMLHeadingElement>(null)
  const form = useForm({ resolver: zodResolver(customWorkoutSchema), defaultValues: blank() })
  const rows = useFieldArray({ control: form.control, name: 'exercises' })
  const fields = form.formState.errors
  function select(workout?: WorkoutTemplate) {
    draft.current = workout?.id ?? null
    setSelected(workout)
    form.reset(workout ? customWorkoutSchema.parse(workout) : blank())
    setMessage('')
    mutation.reset()
  }

  const mutation = useMutation({
    mutationFn: async (action: { id: string; data: CustomWorkoutInput } | { id: string }) => {
      const params = { path: { id: action.id } }
      if ('data' in action) return read(await api.PUT('/api/treinos/personalizados/{id}', { params, body: action.data }), workoutResult)
      read(await api.DELETE('/api/treinos/personalizados/{id}', { params }), z.object({ deleted: z.literal(true) }))
      return null
    },
    onSuccess: async saved => {
      draft.current = saved?.id ?? null
      setSelected(saved ?? undefined)
      form.reset(saved ? customWorkoutSchema.parse(saved) : blank())
      setConfirmDelete(false)
      setMessage(saved ? 'Treino salvo.' : 'Treino excluído. Seu histórico foi preservado.')
      await client.invalidateQueries({ queryKey: ['custom'] })
    },
  })
  const { ref: nameRef, ...nameInput } = form.register('name')
  const { ref: descRef, ...descInput } = form.register('description')
  const { ref: durationRef, ...durationInput } = form.register('durationMinutes', { valueAsNumber: true })

  return <section className="surface overview" aria-labelledby="custom-heading">
    <h2 id="custom-heading" ref={editorHeading} tabIndex={-1}>Treinos personalizados</h2>
    <details className="workout-editor">
      <summary>Montar ou editar treino</summary>
      <div className="editor-fields">
        <div className="row">
          <Button variant="outline" disabled={mutation.isPending} onClick={() => select()}>Novo treino</Button>
          {workouts.map(workout => <Button key={workout.id} variant="outline" aria-pressed={selected?.id === workout.id}
            disabled={mutation.isPending} onClick={() => select(workout)}>Editar {workout.name}</Button>)}
        </div>
        {mutation.error && <Alert severity="error">{errorMessage(mutation.error)}</Alert>}
        {message && <p className="green" role="status">{message}</p>}
        <form className="editor-fields" noValidate onSubmit={form.handleSubmit(data => {
          setMessage('')
          draft.current ??= crypto.randomUUID()
          mutation.mutate({ id: draft.current, data })
        })}>
          <label className="profile-field" htmlFor="custom-name">Nome do treino
            <Input {...nameInput} ref={nameRef} id="custom-name" aria-invalid={!!fields.name} aria-describedby={fields.name ? 'custom-name-error' : undefined} />
            {fields.name && <small className="field-error" id="custom-name-error">{fields.name.message}</small>}
          </label>
          <label className="profile-field" htmlFor="custom-description">Descrição
            <Input {...descInput} ref={descRef} id="custom-description" aria-invalid={!!fields.description} aria-describedby={fields.description ? 'custom-description-error' : undefined} />
            {fields.description && <small className="field-error" id="custom-description-error">{fields.description.message}</small>}
          </label>
          <div className="editor-grid">
            <Controller name="type" control={form.control} render={({ field: { ref, ...field } }) => (
              <label className="profile-field" htmlFor="custom-type">Tipo
                <NativeSelect {...field} ref={ref} id="custom-type" aria-invalid={!!fields.type} aria-describedby={fields.type ? 'custom-type-error' : undefined}>
                  {workoutTypes.map(type => <option key={type} value={type}>{labels[type]}</option>)}
                </NativeSelect>
                {fields.type && <small className="field-error" id="custom-type-error">{fields.type.message}</small>}
              </label>
            )} />
            <label className="profile-field" htmlFor="custom-duration">Duração (min)
              <Input {...durationInput} ref={durationRef} id="custom-duration" type="number" min={1} max={300}
                aria-invalid={!!fields.durationMinutes} aria-describedby={fields.durationMinutes ? 'custom-duration-error' : undefined} />
              {fields.durationMinutes && <small className="field-error" id="custom-duration-error">{fields.durationMinutes.message}</small>}
            </label>
          </div>
          {rows.fields.map((row, index) => <fieldset key={row.id} className="surface inset editor-fields">
            <legend>Exercício {index + 1}</legend>
            <div className="editor-grid">
              {(['name', 'prescription', 'equipment', 'restSeconds', 'loadKg', 'executionTip'] as const).map(key => {
                const isNumeric = key === 'restSeconds' || key === 'loadKg'
                const field = form.register(`exercises.${index}.${key}`, isNumeric ? { setValueAs: optionalNumber } : undefined)
                const issue = fields.exercises?.[index]?.[key]
                const labels = { name: 'Nome do exercício', prescription: 'Prescrição', equipment: 'Equipamento', restSeconds: 'Descanso (s)', loadKg: 'Carga (kg)', executionTip: 'Dicas técnicas' }
                const { ref, ...input } = field
                const id = 'custom-exercise-' + row.id + '-' + key
                const accessibility = { id, 'aria-invalid': !!issue, 'aria-describedby': issue ? id + '-error' : undefined }
                return <label key={key} className="profile-field" htmlFor={id}>{labels[key]}
                  {key === 'executionTip' ? <Textarea {...input} {...accessibility} ref={ref} rows={2} /> :
                    <Input {...input} {...accessibility} ref={ref} type={isNumeric ? 'number' : 'text'}
                      min={isNumeric ? 0 : undefined} step={isNumeric ? (key === 'loadKg' ? 0.01 : 1) : undefined} />}
                  {issue && <small className="field-error" id={id + '-error'}>{issue.message}</small>}
                </label>
              })}
              <Controller name={`exercises.${index}.unilateral`} control={form.control} render={({ field }) => (
                <label className="carbon-check-label"><input type="checkbox" name={field.name} ref={field.ref} checked={!!field.value}
                  onBlur={field.onBlur} onChange={event => field.onChange(event.target.checked)} /><span>Unilateral</span></label>
              )} />
            </div>
            {rows.fields.length > 1 && <Button type="button" variant="destructive" onClick={() => rows.remove(index)} disabled={mutation.isPending}>Remover exercício {index + 1}</Button>}
          </fieldset>)}
          <div className="row">
            <Button variant="outline" disabled={mutation.isPending || rows.fields.length >= 30} onClick={() => rows.append({ name: '', prescription: '' })}>Adicionar exercício</Button>
            <Button variant="default" type="submit" disabled={mutation.isPending}>Salvar treino</Button>
            {selected && <Button variant="destructive" disabled={mutation.isPending} onClick={event => { deleteOpener.current = event.currentTarget; mutation.reset(); setConfirmDelete(true) }}>Excluir treino</Button>}
          </div>
        </form>
      </div>
    </details>
    <Dialog open={confirmDelete} onOpenChange={open => { if (!open && !mutation.isPending) setConfirmDelete(false) }}>
      <DialogContent onEscapeKeyDown={event => { if (mutation.isPending) event.preventDefault() }}
        onInteractOutside={event => { if (mutation.isPending) event.preventDefault() }}
        onCloseAutoFocus={event => { event.preventDefault(); const opener = deleteOpener.current; if (opener?.isConnected && !opener.disabled) opener.focus(); else editorHeading.current?.focus() }}>
        <DialogTitle>Excluir treino personalizado?</DialogTitle>
        <DialogDescription>Seu histórico e recordes serão preservados.</DialogDescription>
        {mutation.error && <Alert severity="error">{errorMessage(mutation.error)}</Alert>}
        <DialogActions><Button variant="ghost" disabled={mutation.isPending} onClick={() => setConfirmDelete(false)}>Cancelar</Button>
          <Button variant="destructive" disabled={mutation.isPending} onClick={() => { if (selected) mutation.mutate({ id: selected.id }) }}>Confirmar exclusão</Button></DialogActions>
      </DialogContent>
    </Dialog>
  </section>
}
