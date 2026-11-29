'use client'

import { useState } from 'react'
import { Alert } from './ui/alert'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs'

const sections = ['Início', 'Treino', 'Saúde', 'Arsenal'] as const

/** Deliberately independent of the authenticated app: no API, cookies or storage. */
export function VisitorDemo({ onExit }: { onExit: () => void }) {
  const [section, setSection] = useState('0')
  const [completed, setCompleted] = useState(false)
  const [equipped, setEquipped] = useState(false)
  return <main className="visitor-demo">
    <header className="between">
      <h1>Carbon · Murim</h1>
      <Badge>Visitante</Badge>
      <Button variant="outline" onClick={onExit}>Voltar ao login</Button>
    </header>
    <Alert severity="info">Demonstração com dados fictícios. Nenhuma informação pessoal é acessada ou salva.</Alert>
    <Tabs value={section} onValueChange={setSection}>
      <TabsList aria-label="Áreas da demonstração">
        {sections.map((name, index) => <TabsTrigger key={name} value={String(index)}>{name}</TabsTrigger>)}
      </TabsList>
      <TabsContent value="0" className="surface visitor-panel">
        <h2>Início</h2>
        <p>Conheça sua jornada de treino e evolução RPG.</p>
        <p>Rank F · Nível 1 · {completed ? 50 : 0} XP de demonstração</p>
        <Button onClick={() => setSection('1')}>Experimentar treino</Button>
      </TabsContent>
      <TabsContent value="1" className="surface visitor-panel">
        <h2>Treino</h2>
        <p>Missão de demonstração: circuito de treino.</p>
        <p>Exemplo: 3 séries · 10 repetições</p>
        <Button disabled={completed} onClick={() => setCompleted(true)}>{completed ? 'Missão simulada concluída' : 'Simular conclusão'}</Button>
        {completed && <Alert severity="success">+50 XP fictícios. Nenhum treino foi registrado.</Alert>}
      </TabsContent>
      <TabsContent value="2" className="surface visitor-panel">
        <h2>Saúde</h2>
        <p>Exemplo de painel de saúde</p>
        <p>Passos: 6.200 · Atividade: 35 min · Peso: 75 kg</p>
        <p className="muted">Valores fictícios. Health Connect e integrações pessoais exigem login Google.</p>
      </TabsContent>
      <TabsContent value="3" className="surface visitor-panel">
        <h2>Arsenal</h2>
        <p>Equipamento de demonstração: Bastão de treino</p>
        <Button onClick={() => setEquipped(value => !value)}>{equipped ? 'Desequipar exemplo' : 'Equipar exemplo'}</Button>
        <p role="status">{equipped ? 'Equipamento simulado ativo' : 'Nenhum equipamento simulado ativo'}</p>
      </TabsContent>
    </Tabs>
    <p className="muted">O progresso da demonstração é descartado ao sair ou atualizar a página.</p>
  </main>
}
