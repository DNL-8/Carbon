'use client'

import { useState } from 'react'
import { Alert, Box, Button, Chip, Paper, Stack, Tab, Tabs, Typography } from '@mui/material'

const sections=['Início','Treino','Saúde','Arsenal'] as const

/** Deliberately independent of the authenticated app: no API, cookies or storage. */
export function VisitorDemo({onExit}:{onExit:()=>void}){
  const [section,setSection]=useState(0)
  const [completed,setCompleted]=useState(false)
  const [equipped,setEquipped]=useState(false)
  return <Box component="main" sx={{maxWidth:780,mx:'auto',p:{xs:2,sm:3},minWidth:0}}>
    <Stack spacing={2}>
      <Stack direction="row" sx={{alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:1}}>
        <Typography component="h1" variant="h5">Carbon · Murim</Typography>
        <Chip label="Visitante" variant="outlined" />
        <Button variant="outlined" onClick={onExit}>Voltar ao login</Button>
      </Stack>
      <Alert severity="info">Demonstração com dados fictícios. Nenhuma informação pessoal é acessada ou salva.</Alert>
      <Tabs value={section} onChange={(_,next:number)=>setSection(next)} variant="scrollable" aria-label="Áreas da demonstração">
        {sections.map((name,index)=><Tab key={name} label={name} id={'demo-tab-'+index} aria-controls={'demo-panel-'+index}/>)}
      </Tabs>
      <Paper role="tabpanel" id={'demo-panel-'+section} aria-labelledby={'demo-tab-'+section} variant="outlined" sx={{p:3}}>
        <Stack spacing={2}>
          <Typography component="h2" variant="h6">{sections[section]}</Typography>
          {section===0&&<>
            <Typography>Conheça sua jornada de treino e evolução RPG.</Typography>
            <Typography>Rank F · Nível 1 · {completed?50:0} XP de demonstração</Typography>
            <Button variant="contained" onClick={()=>setSection(1)}>Experimentar treino</Button>
          </>}
          {section===1&&<>
            <Typography>Missão de demonstração: circuito de treino.</Typography>
            <Typography>Exemplo: 3 séries · 10 repetições</Typography>
            <Button variant="contained" disabled={completed} onClick={()=>setCompleted(true)}>{completed?'Missão simulada concluída':'Simular conclusão'}</Button>
            {completed&&<Alert severity="success">+50 XP fictícios. Nenhum treino foi registrado.</Alert>}
          </>}
          {section===2&&<>
            <Typography>Exemplo de painel de saúde</Typography>
            <Typography>Passos: 6.200 · Atividade: 35 min · Peso: 75 kg</Typography>
            <Typography color="text.secondary">Valores fictícios. Health Connect e integrações pessoais exigem login Google.</Typography>
          </>}
          {section===3&&<>
            <Typography>Equipamento de demonstração: Bastão de treino</Typography>
            <Button variant="contained" onClick={()=>setEquipped(value=>!value)}>{equipped?'Desequipar exemplo':'Equipar exemplo'}</Button>
            <Typography role="status">{equipped?'Equipamento simulado ativo':'Nenhum equipamento simulado ativo'}</Typography>
          </>}
        </Stack>
      </Paper>
      <Typography color="text.secondary" variant="body2">O progresso da demonstração é descartado ao sair ou atualizar a página.</Typography>
    </Stack>
  </Box>
}
