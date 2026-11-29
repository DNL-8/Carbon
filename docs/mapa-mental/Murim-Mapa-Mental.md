---
markmap:
  colorFreezeLevel: 2
  initialExpandLevel: 2
---

# Murim — Fitness RPG & Saúde

## Navegação web

- **Início — /**
  - Herói, XP, moedas e HP
  - Treino em destaque, rascunho, missões e conquistas
  - Avatar V2 compacto
- **Painel — /?tab=painel**
  - Atividade de 7 dias, chefes, sequência e histórico
- **Treinar — /?tab=treinar**
  - Catálogo, treinos personalizados, séries, cargas, descanso
  - Rascunhos, envio pendente, recibo de recompensa
- **Arsenal — /?tab=arsenal**
  - Inventário, compra, resgate, equipar, comparar, conjuntos
  - Personalização, V2 e V3 experimental
- **Saúde — /?tab=progresso**
  - Passos, atividades, sono, frequência cardíaca, calorias
  - Peso, IMC, carga, recuperação, gráficos e importação
- **Oráculo — /?tab=coach**
  - Gemini, treino e recuperação
  - Dados de recuperação somente quando autorizados
- **Extrato — /?tab=extrato**
  - Movimentações de XP e moedas, saldo e paginação
- **Perfil — /?tab=perfil**
  - Ficha, preferências, aparência e logout

## RPG e economia

- **Progressão dual**
  - Caçador: XP, níveis e ranks
  - Murim: Qi e reinos
- **Treino e recompensas**
  - XP, moedas, chefes, missões e conquistas
- **Arsenal V2**
  - V2 legado: 104 IDs, quatro slots, conjuntos e bônus
  - Compra ou resgate separados de equipar
- **Arsenal V3 experimental**
  - V3: 276 itens (250 principais, 26 capas); 104 IDs legados preservados
  - Elmo, peitoral, calça, botas, arma
  - Equipamento cruzado e IDs legados preservados
  - ENABLE_ARSENAL_V3=false por padrão

## Personagem e renderização

- **Avatar V2**
  - Murim e Caçador; GLB, sete animações, câmera
  - WebGL e fallback SVG disponíveis
- **Avatar V3 experimental**
  - Rig de 21 ossos, morphs, PBR, Qi e Mana
  - Oito GLBs: dois estilos e quatro perfis
  - Ultra 350k, Alto 200k, Médio 100k, Econômico 50k triângulos totais
  - Carregamento sob demanda, redução automática, diagnóstico
- **Pipeline 3D**
  - Blender, glTF/GLB e Meshoptimizer
  - Three.js 0.186.0, React Three Fiber 9.8.2
- **Pendências 3D**
  - GPU física e celular, revisão artística e clipping
  - Empacotamento runtime e ativação autorizada
  - Remoção de seleção manual SVG ainda não confirmada

## Arquitetura web

- **Frontend**
  - Next.js 16.4.6 App Router, React 19.3.1, TypeScript 5.9.3
  - shadcn/ui, Tailwind 4, Radix, Recharts, Motion, Sonner (MUI/Emotion temporários)
  - TanStack Query, React Hook Form, Zod, OpenAPI Fetch
  - Node 24 e Bun 1.4.5 na CI
- **Fluxo**
  - Web e Android → proxy Next.js → FastAPI → PostgreSQL
- **Backend**
  - Python 3.13 na CI, FastAPI, Uvicorn, Pydantic
  - SQLAlchemy, psycopg, Alembic, Authlib, HTTPX
  - Cryptography, joserfc e uv
- **Estrutura**
  - frontend/, backend/, android/, src/, scripts/, docs/
  - AGENTS.md e DESIGN.md

## Dados e segurança

- **PostgreSQL / Neon**
  - Perfil, treinos, saúde, progresso, inventário e extrato
  - Alembic, revisões V3 0002 e 0003
  - Backup age, pg_dump e pg_restore
- **Autenticação**
  - Google OAuth2/OIDC e Authlib
  - Sessões próprias, cookie HttpOnly, sem senha ou visitante
  - Cadastro fechado por padrão; modo aberto configurável
- **Integridade**
  - Isolamento por proprietário, transações e idempotência
  - CSRF, autorização no servidor, segredos privados
- **Privacidade**
  - LGPD, minimização e consentimento
  - Oráculo informativo, não diagnóstico

## Integrações e Android

- **Google e Gemini**
  - Login verificado e Oráculo de treino e recuperação
- **Strava**
  - OAuth e importação de atividades
- **Importação de arquivos**
  - Apple Health, Samsung Health, GPX, CSV
- **Android**
  - Kotlin, Compose, Material 3, SDK 35, Java 17, Gradle
  - Health Connect, WorkManager, armazenamento criptografado
  - Mínimo API 26; integração pelo proxy web

## CI/CD e infraestrutura

- **Infraestrutura**
  - GitHub, Vercel web/API, Neon
  - Deploy automático bloqueado por configuração versionada
- **Backend CI**
  - Ruff, pytest, oráculos, Alembic, Docker, backup e pip-audit
- **Frontend CI**
  - Biome, TypeScript, OpenAPI, Bun Audit, build e Playwright
- **Android CI**
  - JUnit, Gradle, emulador API 35 e APK
- **Arsenal V3 CI**
  - Catálogo, economia, migrações, persistência e navegador
- **Avatar V3 CI**
  - Blender, Meshoptimizer, prévia e integração GLB
- **Evidência**
  - 04030c0: cinco workflows aprovados
  - PR 31; não comprova deploy ou hardware físico

## Roadmap e fontes

- **Primeira versão: 10 usuários**
  - Filtros por alterações, caches e segurança
  - Carga com 10 e 20 usuários simultâneos
  - Deploy seguro, rollback e homologação final
- **Homologação real**
  - Google, Gemini, Health Connect em aparelho físico
  - V3: revisão artística, GPU física e ativação autorizada
- **Fontes**
  - frontend/components/murim.tsx e frontend/app/page.tsx
  - Manifests, READMEs, docs/ci.md e AGENTS.md
  - Snapshot 04030c0 de 29/11/2026

## Plano vigente 29/11/2026
- [Roadmap](../ROADMAP-MIGRACAO.md)
- [Avatar V3 — Blender sem Meshy](../CHECKLIST-AVATAR-V3-BLENDER.md)
  - Remodelar ou substituir protótipos sem perder identidade, IDs, inventário e progresso
  - 250 principais + 26 capas; 30 conjuntos e 60 famílias planejadas
  - 350/200/100/50 mil triângulos totais
- Rust/WASM ou PyO3 somente se gargalo medido
- CI completa no SHA final; hardware físico e revisão artística obrigatórios
