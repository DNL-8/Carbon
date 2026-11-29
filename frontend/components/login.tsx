'use client'

import { useState } from 'react'
import styles from './login.module.css'
import { authRequest, errorMessage } from '../lib/auth'
import { Glyph } from './glyph'
import { VisitorDemo } from './visitor-demo'

export function Login() {
  const [error, setError] = useState('')
  const [social, setSocial] = useState(false)
  const [visitor, setVisitor] = useState(false)

  async function google() {
    setSocial(true); setError('')
    try {
      const result = await authRequest('sign-in/social', { provider: 'google', callbackURL: '/', disableRedirect: true })
      const target = new URL(result.url ?? '')
      if (target.origin !== 'https://accounts.google.com') throw new Error('Não foi possível conectar ao Google.')
      window.location.assign(target.href)
    } catch (cause) { setError(errorMessage(cause)); setSocial(false) }
  }

  if(visitor) return <VisitorDemo onExit={()=>setVisitor(false)} />

  return <main className="auth-page"><div className="auth-card">
    <section aria-labelledby="auth-title" className="auth-intro">
      <div className="brand"><span><Glyph name="bolt" /></span>Carbon · Murim</div>
      <div className="auth-copy">
        <h1 id="auth-title">Seu treino.<br /><strong>Sua evolução.</strong></h1>
        <p>Registre seus treinos, acompanhe a saúde pelo Health Connect e evolua seu personagem no Murim.</p>
      </div>
      {/* The original mascot is decorative in this screen. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/mascote-murim.svg" width="290" height="290" decoding="async" alt="" />
    </section>
    <section aria-labelledby="auth-access" className="auth-panel">
      <div><h2 id="auth-access">Acessar o Murim</h2><p>Entre para continuar sua jornada.</p></div>
      <button type="button" className={`${styles.button} ${styles.google}`} onClick={google} disabled={social}><b aria-hidden="true">G</b>{social ? 'Conectando…' : 'Entrar com Google'}</button>
      <button type="button" className={`${styles.button} ${styles.outline}`} disabled={social} onClick={()=>setVisitor(true)}>Entrar como visitante</button>
      {error && <div className={styles.error} role="alert"><span>{error}</span><button type="button" className={styles.dismiss} aria-label="Fechar aviso" onClick={() => setError('')}>×</button></div>}
      <p>Acesso completo limitado a 10 usuários autorizados pelo Google.</p>
      <p>Visitantes podem explorar o aplicativo com dados de demonstração.</p>
    </section>
  </div></main>
}
