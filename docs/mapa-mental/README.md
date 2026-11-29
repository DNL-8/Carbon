# Mapa mental — Murim / Carbon

Visualização nativa do GitHub. Para explorar os detalhes no Markmap, abra [Markdown hierárquico](Murim-Mapa-Mental.md). Para edição no Obsidian, baixe o [Canvas](Murim-Mapa-Mental.canvas) para seu Vault.

```mermaid
mindmap
  root((Murim Carbon))
    g0[Navegação web]
      n0_0[Início]
      n0_1[Painel]
      n0_2[Treinar]
      n0_3[Arsenal]
      n0_4[Saúde]
      n0_5[Oráculo]
      n0_6[Extrato]
      n0_7[Perfil]
    g1[RPG e economia]
      n1_0[Progressão dual]
      n1_1[Treino e recompensas]
      n1_2[Arsenal V2]
      n1_3[Arsenal V3 experimental]
    g2[Personagem e renderização]
      n2_0[Avatar V2]
      n2_1[Avatar V3 experimental]
      n2_2[Pipeline 3D]
      n2_3[Pendências 3D]
    g3[Arquitetura web]
      n3_0[Frontend]
      n3_1[Fluxo]
      n3_2[Backend]
      n3_3[Estrutura]
    g4[Dados e segurança]
      n4_0[PostgreSQL / Neon]
      n4_1[Autenticação]
      n4_2[Integridade]
      n4_3[Privacidade]
    g5[Integrações e Android]
      n5_0[Google e Gemini]
      n5_1[Strava]
      n5_2[Importação de arquivos]
      n5_3[Android]
    g6[CI/CD e infraestrutura]
      n6_0[Infraestrutura]
      n6_1[Backend CI]
      n6_2[Frontend CI]
      n6_3[Android CI]
      n6_4[Arsenal V3 CI]
      n6_5[Avatar V3 CI]
      n6_6[Evidência]
    g7[Roadmap e fontes]
      n7_0[Primeira versão: 10 usuários]
      n7_1[Homologação real]
      n7_2[Fontes]
```

## Estado da documentação

Snapshot de [`04030c0`](https://github.com/DNL-8/Carbon/commit/04030c0541ce65682cedc2cf703ba190598ec017), em 29/11/2026. Os cinco workflows desse commit foram concluídos com sucesso. V3 continua experimental e desativado por padrão. CI aprovada não equivale a homologação física ou publicação em produção.

Fontes: [navegação web](../../frontend/components/murim.tsx), [frontend](../../frontend/README.md), [backend](../../backend/README.md), [CI](../ci.md), [AGENTS](../../AGENTS.md).

## Arquitetura vigente

Next.js/React, shadcn/ui/Tailwind/Radix/Recharts/Motion/Sonner em migração, FastAPI/Neon e Kotlin. Rust opcional apenas após perfil de desempenho. 
> Diretriz vigente de 29/11/2026: V3 tem 250 equipamentos principais em cinco slots (50 por slot), 26 capas cosméticas, 276 itens ao todo, sete raridades, 30 conjuntos e 60 famílias visuais planejadas. Os 104 IDs são legados; preservar dados, propriedade, economia, progresso e compatibilidade, não obrigatoriamente os modelos antigos. Refinar ou substituir protótipos dos dois personagens e equipamentos em Blender, sem Meshy. Manter fallback V2 e V3 desativado até homologação física/artística, CI final e autorização. Consulte [checklist Blender](../CHECKLIST-AVATAR-V3-BLENDER.md).

[Roadmap](../ROADMAP-MIGRACAO.md). O Canvas é uma representação anterior; este Markdown registra a direção vigente.
