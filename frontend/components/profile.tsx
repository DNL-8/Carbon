'use client'

import { useState } from 'react'
import { Alert } from './ui/alert'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { NativeSelect } from './ui/native-select'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { profileSchema, type ProfileInput } from '../shared/training'
import { api, profileResult, read } from '../lib/api'
import { errorMessage } from '../lib/auth'

const initial: ProfileInput = { name: '', heroClass: 'Guerreiro', objective: 'Ambos', experience: 'Iniciante' }
const pick = {
  heroClass: ['Guerreiro', 'Arqueiro', 'Mago'],
  objective: ['Emagrecer', 'Condicionamento', 'Ambos'],
  experience: ['Iniciante', 'Intermediário', 'Avançado'],
}

export function Profile({ profile, onSave, onSignOut }: {
  profile?: ProfileInput; onSave: (profile: ProfileInput) => void; onSignOut: () => void
}) {
  const [error, setError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(profileSchema), defaultValues: profile ?? initial,
  })
  return <section className="surface profile-card" aria-labelledby="profile-title">
    <h1 id="profile-title">{profile ? 'Seu perfil' : 'Crie sua ficha de personagem'}</h1>
    {!profile && <p>Preencha sua ficha para abrir o painel. As medidas de saúde são opcionais.</p>}
    {error && <Alert severity="error">{error}</Alert>}
    <form noValidate className="profile-form" onSubmit={handleSubmit(async values => {
      try {
        setError('')
        const body = { ...values }
        if (body.avatar?.startsWith('c2:')) delete body.avatar
        const { profile: saved } = read(await api.PUT('/api/heroi', { body }), profileResult)
        if (saved) onSave({ ...saved, ...(profile?.avatar?.startsWith('c2:') ? { avatar: profile.avatar } : {}) })
      } catch (cause) { setError(errorMessage(cause)) }
    })}>
      <label className="profile-field" htmlFor="profile-name">Nome do herói
        <Input id="profile-name" {...register('name')} autoComplete="nickname"
          aria-invalid={!!errors.name} aria-describedby={errors.name ? 'profile-name-error' : undefined} />
        {errors.name && <span id="profile-name-error" className="field-error" role="alert">{errors.name.message}</span>}
      </label>
      {([['heroClass', 'Classe'], ['objective', 'Objetivo'], ['experience', 'Experiência']] as const).map(([key, label]) =>
        <label key={key} className="profile-field" htmlFor={'profile-' + key}>{label}
          <NativeSelect id={'profile-' + key} {...register(key)}
            aria-invalid={!!errors[key]} aria-describedby={errors[key] ? 'profile-' + key + '-error' : undefined}>
            {pick[key].map(option => <option key={option} value={option}>{option}</option>)}
          </NativeSelect>
          {errors[key] && <span id={'profile-' + key + '-error'} className="field-error" role="alert">{errors[key]?.message}</span>}
        </label>
      )}
      <details><summary>Medidas de saúde opcionais</summary><div className="profile-form measures">
        {([['heightCm', 'Altura (cm)'], ['weightKg', 'Peso (kg)'], ['restingHrBaseline', 'FC de repouso'], ['maxHrEstimated', 'FC máxima']] as const).map(([key, label]) =>
          <label key={key} className="profile-field" htmlFor={'profile-' + key}>{label}
            <Input id={'profile-' + key} type="number" step="any"
              {...register(key, { setValueAs: (value: string) => value === '' ? null : Number(value) })}
              aria-invalid={!!errors[key]} aria-describedby={errors[key] ? 'profile-' + key + '-error' : undefined} />
            {errors[key] && <span id={'profile-' + key + '-error'} className="field-error" role="alert">{errors[key]?.message}</span>}
          </label>
        )}
      </div></details>
      <Button type="submit" variant="default" disabled={isSubmitting}>{isSubmitting ? 'Salvando…' : profile ? 'Salvar ficha' : 'Criar ficha'}</Button>
      <Button variant="ghost" onClick={onSignOut} disabled={isSubmitting}>Sair da conta</Button>
    </form>
  </section>
}
