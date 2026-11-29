<div align="center">

<img src="frontend/public/assets/mascote-murim.svg" width="116" alt="Mascote guerreiro Murim com esfera de Qi">

# Murim — Fitness RPG & Saúde

**Treine no mundo real. Evolua seu personagem no jogo.**

Treinos, saúde e progressão RPG em um aplicativo web e Android.

![Next.js](https://img.shields.io/badge/Next.js-16.4-000000?logo=nextdotjs) ![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white) ![Kotlin](https://img.shields.io/badge/Android-Kotlin-7F52FF?logo=kotlin&logoColor=white) ![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel)

[![Backend CI](https://github.com/DNL-8/Carbon/actions/workflows/backend-ci.yml/badge.svg?branch=feature%2Farsenal-v3-layout)](https://github.com/DNL-8/Carbon/actions/workflows/backend-ci.yml) [![Frontend CI](https://github.com/DNL-8/Carbon/actions/workflows/frontend-ci.yml/badge.svg?branch=feature%2Farsenal-v3-layout)](https://github.com/DNL-8/Carbon/actions/workflows/frontend-ci.yml) [![Android CI](https://github.com/DNL-8/Carbon/actions/workflows/android-ci.yml/badge.svg?branch=feature%2Farsenal-v3-layout)](https://github.com/DNL-8/Carbon/actions/workflows/android-ci.yml) [![Arsenal V3 CI](https://github.com/DNL-8/Carbon/actions/workflows/arsenal-v3-ci.yml/badge.svg?branch=feature%2Farsenal-v3-layout)](https://github.com/DNL-8/Carbon/actions/workflows/arsenal-v3-ci.yml) [![Avatar V3 CI](https://github.com/DNL-8/Carbon/actions/workflows/avatar-v3-ci.yml/badge.svg?branch=feature%2Farsenal-v3-layout)](https://github.com/DNL-8/Carbon/actions/workflows/avatar-v3-ci.yml) [![Security CI](https://github.com/DNL-8/Carbon/actions/workflows/security-ci.yml/badge.svg?branch=feature%2Farsenal-v3-layout)](https://github.com/DNL-8/Carbon/actions/workflows/security-ci.yml) [![Load CI](https://github.com/DNL-8/Carbon/actions/workflows/load-ci.yml/badge.svg?branch=feature%2Farsenal-v3-layout)](https://github.com/DNL-8/Carbon/actions/workflows/load-ci.yml) [![Release CI](https://github.com/DNL-8/Carbon/actions/workflows/release-ci.yml/badge.svg?branch=feature%2Farsenal-v3-layout)](https://github.com/DNL-8/Carbon/actions/workflows/release-ci.yml)

[**Acessar aplicativo**](https://carbon-web-nine.vercel.app) · [Funcionalidades](#funcionalidades) · [Arquitetura](#arquitetura) · [Quickstart](#como-rodar-localmente) · [Testes](#testes-e-qualidade) · [Roadmap](#status-do-projeto) · [Documentação](#documentação)

</div>

---

## Prévia visual

<div align="center">
  <img src="frontend/public/assets/mascote-murim.svg" width="120" alt="Arte do mascote Murim">
  <p><strong>Murim e Caçador · evolução, treinos e equipamentos</strong></p>
</div>

| Web | Android |
| --- | --- |
| [Abrir app web](https://carbon-web-nine.vercel.app) | [Guia do app Android](android/README.md) |
| [Capturas reais de homologação Playwright](https://github.com/DNL-8/Carbon/actions/runs/46243737874) | [Capturas e APK de teste do emulador](https://github.com/DNL-8/Carbon/actions/runs/46243737778) |

As capturas são geradas com contas e dados sintéticos. Os arquivos ficam nos artefatos das execuções, com retenção limitada (sete dias); não são imagens permanentes versionadas no repositório. O mascote é uma arte do projeto, não uma captura de tela. Consulte também [Avatar 3D](docs/avatar-3d.md) e o [mapa mental](docs/mapa-mental/README.md).

## Sobre o projeto

Carbon é a base do Murim, voltado inicialmente a dez usuários, com foco em simplicidade, desempenho, segurança, baixo custo e manutenção. A atividade física alimenta duas trilhas de evolução: **Caçador (XP)** e **cultivo (Qi)**. O cadastro Google é fechado por padrão, com abertura opcional para identidades verificadas; não há senha nem modo visitante.

## Funcionalidades

| Módulo | O que faz |
| --- | --- |
| 🏋️ **Treinos** | Catálogo e treinos personalizados, séries, cargas, repetições, cronômetro de descanso e histórico. |
| ⚔️ **Progressão RPG** | XP, Qi, níveis, atributos, batalhas contra chefes, missões, votos e conquistas. |
| 🛡️ **Arsenal** | 104 equipamentos no V2; V3 experimental integrado com 276 itens, prévia 3D e inventário compatível. |
| ❤️ **Saúde** | Atividades, passos, sono, frequência cardíaca, calorias, peso, IMC e indicadores de carga e recuperação. |
| 📈 **Relatórios** | Gráficos de evolução do peso e tendência de atividades, filtros por período e fonte e valores em texto. |
| 📥 **Importação** | Arquivos do Apple Health e Samsung Health, GPX e CSV, além de integração OAuth com o Strava. |
| 📱 **Android** | App Kotlin que sincroniza dados autorizados do Health Connect. |
| 🔮 **Oráculo** | Assistente com Gemini para consultas sobre treino e recuperação. |

O Oráculo envia ao Gemini a pergunta, dados de progressão e perfil de jogo e um resumo dos treinos. O resumo de recuperação e carga só é incluído quando autorizado na consulta.

> [!IMPORTANT]
> As métricas de recuperação e as respostas do Oráculo são informativas. Não constituem diagnóstico nem recomendação médica individual.

<details>
<summary><strong>Regras do Arsenal</strong></summary>

<br>

- **Peças:** quatro slots (Cabeça, Vestimenta, Manto e Arma), com 26 peças cada. São 51 de Caçador, 51 de Murim e duas iniciais.
- **Aquisição:** 15 recompensas de marco, resgatadas sem custo (inclusive por progresso anterior), e 87 compras com moedas. Adquirir e equipar são ações separadas.
- **Bônus:** especializados em XP, moedas ou dano contra chefes. Os conjuntos dão +4% com 2 peças ou +10% com 4 peças (não acumulam).
- **Catálogo:** busca que ignora acentos, filtros, ordenação, 24 peças por página e comparação com o equipamento ativo.
- **Avatar:** o Avatar V2 é uma prévia 3D opcional de modelos GLB articulados (Murim e Caçador), renderizada por Three.js e React Three Fiber. Mantém as 33 famílias e as 104 variantes de equipamentos, sete animações, personalização, câmera, pausa e movimento reduzido. O avatar procedural WebGL anterior e seu fallback SVG permanecem disponíveis.
- **Identidade visual:** vestes e adornos marciais, equipamentos táticos de Caçador e efeitos de Qi/Mana. Visores, armas duplas, ombreiras e capas possuem encaixes específicos. Há validação automatizada e amostragem aproximada de colisões; revisão visual completa e desempenho físico permanecem pendentes.

A coleção completa é opcional e não exige uma rotina específica de treino. Detalhes em [Arsenal V2](docs/plano-arsenal.md).

</details>

## Arquitetura

```mermaid
flowchart TD
    U["Usuários"] --> W["Frontend web<br/>Next.js + React"]
    U --> A["App Android<br/>Kotlin"]
    HC["Health Connect<br/>Dados de saúde"] --> A
    W --> P["Proxy da API · Next.js"]
    A --> P
    P --> F["Backend · FastAPI / Python<br/>Treinos, saúde e RPG"]
    F --> D[("Banco de dados<br/>PostgreSQL / Neon")]
    F <--> G["Google OAuth · Login"]
    F <--> S["Strava · Atividades"]
    F <--> I["Gemini · Assistente IA"]

    classDef client fill:#1e3a5f,stroke:#60a5fa,color:#ffffff
    classDef gateway fill:#422006,stroke:#fb923c,color:#fff7ed
    classDef server fill:#164e3b,stroke:#34d399,color:#ffffff
    classDef storage fill:#312e81,stroke:#a5b4fc,color:#ffffff
    class W,A client
    class P gateway
    class F server
    class D storage
```

A web e o Android falam com a API pelo proxy do Next.js. O FastAPI concentra autenticação, autorização, regras de negócio e persistência. O diagrama descreve a arquitetura do código, não um ambiente de produção homologado.


## Stack técnica

| Camada | Tecnologias |
| --- | --- |
| Frontend | Next.js App Router, React, TypeScript, Material UI, Emotion, MUI X Charts |
| Estado, formulários e API | TanStack Query, React Hook Form, Zod, OpenAPI Fetch |
| Renderização 3D | Three.js 0.186.0, React Three Fiber 9.8.2, GLB/glTF, Blender |
| Backend | Python 3.13 na CI, FastAPI, Pydantic, Uvicorn, Authlib, OAuth2/OIDC |
| Banco de dados | PostgreSQL / Neon, SQLAlchemy, psycopg, Alembic |
| Android | Kotlin, Jetpack Compose, Material 3, Health Connect, WorkManager |
| Infraestrutura | Vercel (web e API), Neon, GitHub Actions |
| Qualidade e segurança | Biome, Ruff, pytest, Playwright, axe-core, JUnit, CodeQL, pip-audit, Bun Audit, k6 |
| Gerenciamento | Bun e uv com lockfiles; Gradle wrapper |

## Estrutura de pastas

```text
Carbon/
├── frontend/           # Next.js, interface web e testes
├── backend/            # FastAPI, regras de negócio e migrações
├── android/            # Kotlin e Health Connect
├── src/                # Regras e tipos RPG compartilhados
├── scripts/            # Paridade, carga, backup e gates
├── docs/               # Guias, homologação e mapa mental
├── .github/workflows/  # Integração contínua
├── AGENTS.md           # Instruções de desenvolvimento
└── DESIGN.md           # Identidade visual
```

## Como rodar localmente

### Pré-requisitos

| Para | Instale |
| --- | --- |
| Web | Node.js 24 e Bun 1.4.5 |
| API | Python 3.13 e uv |
| Banco | PostgreSQL 16 ou superior (a CI usa o 18), em uma instância só para desenvolvimento |
| Login | Cliente OAuth no Google Cloud |
| Android (opcional) | JDK 17 e Android SDK 35 |

Os comandos usam **Windows PowerShell**. Clone o repositório e entre na raiz; as etapas 2 a 4 continuam em `backend/`.

```powershell
git clone https://github.com/DNL-8/Carbon.git
cd Carbon
```

> [!CAUTION]
> Nunca aponte o ambiente local, os testes ou o bootstrap para o banco de produção.

### 1. Configurar o backend

```powershell
cd backend
uv sync --locked
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Preencha o `backend/.env`:

| Variável | Uso |
| --- | --- |
| `DATABASE_URL` | Conexão PostgreSQL da API. |
| `APP_ORIGIN` | Origem exata do frontend. Localmente, `http://127.0.0.1:38200` (a configuração HTTP de login não aceita `localhost`; fora do loopback, use HTTPS). |
| `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` | Cliente OAuth do Google. |
| `PYTHON_AUTH_SECRET` | Segredo aleatório com pelo menos 32 caracteres. |
| `GOOGLE_USERS` | JSON que liga o `sub` de cada conta Google a um ID interno distinto. |
| `ENABLE_ARSENAL_V3` | `false` por padrão; habilitar somente em ambiente isolado preparado, com assets V3 e migrações validadas. |
| `ENABLE_WRITES` | Vem como `false`. Use `true` em um ambiente preparado para registrar dados e usar o Oráculo. |
| `GEMINI_API_KEY` e `GEMINI_MODEL` | Opcionais, para o Oráculo. |
| `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET` e `STRAVA_SESSION_SECRET` | Opcionais, para o Strava. Exigem `APP_ORIGIN` em HTTPS e segredo de sessão com 32 caracteres ou mais. |

No Google Cloud, cadastre a URI de callback `http://127.0.0.1:38200/api/auth/callback/google`. Veja [autenticação Google](docs/python-auth-cutover.md).

### 2. Preparar o banco

O Alembic lê as variáveis do terminal (não do `.env`) e exige uma conexão direta, sem pooler. Crie previamente um banco de desenvolvimento **novo e vazio**:

```powershell
$env:MURIM_MIGRATION_DATABASE_URL = 'postgresql://USUARIO:SENHA@127.0.0.1:5432/murim_dev'
$env:MURIM_BOOTSTRAP_EMPTY = '1'
uv run alembic upgrade head
Remove-Item Env:MURIM_BOOTSTRAP_EMPTY
uv run alembic check
Remove-Item Env:MURIM_MIGRATION_DATABASE_URL
```

Substitua os valores de exemplo pela conexão privada de desenvolvimento e confirme o sucesso de cada comando. Em um banco **existente** com o schema compatível, não defina `MURIM_BOOTSTRAP_EMPTY`. Para o schema antigo, siga a [migração legada](docs/migracao-legado.md).

### 3. Provisionar o usuário (modo fechado)

No modo aberto, configure GOOGLE_OPEN_SIGNUP=true; o primeiro login cria a conta.

No modo fechado, o login não cria contas. Em um banco de desenvolvimento novo, após confirmar a identidade e o e-mail verificado de cada conta Google, insira o usuário com o mesmo e-mail:

```sql
INSERT INTO auth_user (id, name, email, email_verified)
VALUES ('jogador-dev', 'Jogador Dev', 'voce@example.com', true);
```

Depois, associe o `sub` verificado dessa conta ao ID no `.env`:

```dotenv
GOOGLE_USERS={"SEU_GOOGLE_SUB":"jogador-dev"}
```

Use IDs distintos para todas as contas autorizadas. Nunca vincule automaticamente uma conta apenas pelo e-mail nem versione as identidades reais.

### 4. Iniciar a API

```powershell
uv run uvicorn app.main:app --host 127.0.0.1 --port 38202 --no-access-log
```

| Endereço | Para quê |
| --- | --- |
| http://127.0.0.1:38202/docs | Swagger |
| http://127.0.0.1:38202/api/health | Verifica se o processo está no ar |
| http://127.0.0.1:38202/api/ready | Verifica autenticação e banco |

### 5. Iniciar o frontend

Em outro terminal, na raiz do repositório:

```powershell
cd frontend
bun install --frozen-lockfile
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
bun run dev --port 38200
```

O `.env.local` precisa de `MURIM_FASTAPI_ORIGIN=http://127.0.0.1:38202`. Acesse http://127.0.0.1:38200.

### 6. Compilar o Android (opcional)

Em outro terminal, na raiz do repositório:

```powershell
cd android
.\gradlew.bat :app:testDebugUnitTest :app:assembleDebug "-PfitnessApiOrigin=https://seu-app.example"
```

- O APK sai em `android/app/build/outputs/apk/debug/app-debug.apk`.
- Informe sempre a origem HTTPS do seu ambiente, igual ao `APP_ORIGIN`, por `-PfitnessApiOrigin` ou pela variável `FITNESS_API_ORIGIN`. Sem isso, o build usa `https://carbon-web-nine.vercel.app`; o APK de CI continua usando a origem fictícia.
- No Google Cloud, registre o pacote `com.dnl8.fitnessrpg.debug` (versão debug) e o SHA-1 da assinatura.
- Requer Android 8.0 (API 26) ou superior. A disponibilidade do Health Connect depende também do sistema e das permissões do dispositivo.

No Linux ou macOS, use `./gradlew`. Instalação e permissões estão no [guia Android](android/README.md).

## Testes e qualidade

| Diretório | Comandos |
| --- | --- |
| `backend/` | `uv run ruff check .` · `uv run pytest -q` |
| `frontend/` | `bun run lint` · `bun run typecheck` · `bun run build` · `bun run test` |
| `android/` | `.\\gradlew.bat :app:testDebugUnitTest :app:assembleDebug` |

Os testes de integração exigem PostgreSQL descartável em loopback, banco `murim_fastapi_test` inicializado e `MURIM_TEST_DATABASE_URL`. Sem essa variável, o pytest pula testes de integração. Playwright requer `uv sync --locked` no backend, `bun run build`, `bunx playwright install chromium` e portas 38200 e 38212 livres. Google, Gemini e Strava são simulados. Ao mudar OpenAPI, execute `bun run generate:api` no frontend.

| Workflow | Cobertura |
| --- | --- |
| Backend CI | Regras de negócio, PostgreSQL, Alembic, backup e restauração sintética |
| Frontend CI | OpenAPI, tipagem, lint, build e Playwright |
| Android CI | Testes unitários, emulador e APK debug |
| Arsenal V3 | Catálogo, economia, persistência e navegador |
| Avatar V3 | Blender, rig, GLB, prévia e integração |
| Security CI | CodeQL e auditoria de dependências |
| Load CI | k6 autenticado, 10 e 20 usuários |
| Release CI | Gate de publicação e smoke tests manuais |

### Desempenho — ambiente descartável

| Indicador | 10 usuários | 20 usuários |
| --- | ---: | ---: |
| Requisições | 2.016 | 4.032 |
| Latência p95 | 29,57 ms | 40,77 ms |
| Latência p99 | 70,40 ms | 106,07 ms |
| Erros HTTP | 0% | 0% |
| Checks aprovados | 100% | 100% |

[Resultados k6 — 561ebff](https://github.com/DNL-8/Carbon/actions/runs/46242103454). Uma única cobrança por proprietário e conta observadora intacta. Esses resultados medem FastAPI com PostgreSQL local, não produção ou renderização 3D. Consulte [CI](docs/ci.md) e [publicação segura](docs/publicacao-segura.md).

## Avatar V2

- No Arsenal, abra a engrenagem e escolha **Abrir laboratório GLB**. A prévia não compra, equipa nem altera bônus por si só.
- Em Início/Painel e durante o treino, use **Exibir Avatar V2** para a visualização compacta sob demanda.
- Escolha Murim, Caçador ou Automático, personalize a aparência e permita equipamentos dos dois mundos. A aparência é cosmética; propriedade e bônus continuam validados pelo FastAPI.
- Modelos atuais: Murim 733.532 bytes; Caçador 741.412 bytes; total 1.474.944 bytes (aprox. 1,47 MB). O orçamento de laboratório é de até 1,5 MB e 18.000 triângulos por GLB.
- Sete clips: repouso, ataque, vitória, descanso, defesa, esquiva e canalização de Qi/Mana. Consulte [guia técnico](docs/avatar-3d.md) e [homologação do Avatar V2](docs/HOMOLOGACAO-AVATAR-V2.md).

## Avatar/Arsenal V3 — integrado à main

Em 28/11/2026, a main recebeu o commit `0bbab99` por fast-forward. V2 permanece disponível; V3 é experimental e `ENABLE_ARSENAL_V3=false` por padrão. A integração não constitui deploy nem ativação em produção.

V3 oferece 250 peças principais (elmo, peitoral, calça, botas e arma) e 26 capas cosméticas, com 104 IDs legados preservados, equipamento cruzado Murim/Caçador, rig de 21 ossos, morphs, animações procedurais e PBR. LOD real com limites totais Ultra 350 mil, Alto 200 mil (padrão), Médio 100 mil e Econômico 50 mil triângulos, incluindo acessórios e efeitos. Seleção manual e redução automática conservadora; carregamento sob demanda.

Evidências no SHA `bae4f71`: [CI Avatar](https://github.com/DNL-8/Carbon/actions/runs/46199924106) (21 testes e dois previews) e [CI aplicação](https://github.com/DNL-8/Carbon/actions/runs/46199924202) (201 Python, 36 Playwright, Android e Alembic). A homologação física continua separada dos testes automatizados. Restam hardware físico, aprovação artística, clipping em movimento, empacotamento de deploy, backup e migrações autorizadas. Não usar FPS de software como medida de GPU física.

[Plano e evidências V3](frontend/experiments/avatar-v3/ARSENAL-V3.md).

## Health Connect

A sincronização manual consulta os últimos 30 dias. Com conexão e permissão de leitura em segundo plano, o WorkManager também sincroniza periodicamente, a cada seis horas aproximadamente.

- Coleta somente calorias ativas, sem o metabolismo basal.
- Medições ausentes não aparecem como zero nos relatórios.
- Importações são deduplicadas, e atividades corrigidas mantêm o XP original.
- Tokens de alterações são criptografados por conta e permissões; o checkpoint só avança após a confirmação dos lotes.

**Limitações atuais:** alterações provocam a releitura da janela de 30 dias; exclusões individuais e correções fora dessa janela não são reconciliadas automaticamente; calorias importadas por versões antigas podem representar a energia total.

## Segurança e privacidade

- Acesso restrito a identidades Google vinculadas a contas internas distintas.
- O servidor valida a sessão, a origem das escritas e a propriedade dos registros.
- Sessões web usam cookies `HttpOnly` e `SameSite` (`Secure` em HTTPS), expiram em sete dias e têm apenas o hash do token guardado no servidor.
- O Android mantém o cookie em armazenamento criptografado.
- Nunca versione segredos, tokens, IDs de contas autorizadas ou dados pessoais de saúde.
- O backup criptografado do PostgreSQL tem workflow próprio; sua configuração e a restauração real precisam ser verificadas.

## Hospedagem e publicação

- Web: [carbon-web-nine.vercel.app](https://carbon-web-nine.vercel.app).
- API: [carbon-api-indol.vercel.app](https://carbon-api-indol.vercel.app).
- Banco: Neon PostgreSQL.
- Produção verificada anteriormente no Vercel como READY no commit `628c97b`; isso não comprova homologação funcional.
- Os três arquivos `vercel.json` mantêm o deploy automático da main desabilitado. A publicação é manual, autorizada e condicionada à CI do SHA exato, backup real restaurável, compatibilidade e smoke tests; [guia de rollback](docs/publicacao-segura.md).

## Status do projeto

A CI dos sete workflows de homologação passou no commit [561ebff](https://github.com/DNL-8/Carbon/commit/561ebff80584349303017a69c8ffaa058d69c9d3) (20 jobs). O gate de publicação foi implementado no commit [82406ec](https://github.com/DNL-8/Carbon/commit/82406ec0ba07baf2e52f7c45254b5c91e1f4b7a5). Consulte os checks atuais no [PR #31](https://github.com/DNL-8/Carbon/pull/31/checks); os badges mostram a branch de desenvolvimento, não a produção.

- [x] Arquitetura Next.js + FastAPI + PostgreSQL + Kotlin
- [x] Catálogo V3 experimental integrado, preservando o V2
- [x] CI separada, filtros, caches e Security CI
- [x] Carga sintética com 10 e 20 usuários
- [x] Gate de publicação e plano de rollback implementados
- [ ] Finalizar acabamento visual e desempenho físico do Avatar/Arsenal V3
- [ ] Homologar Google, Gemini e Strava reais
- [ ] Homologar Health Connect em Android físico
- [ ] Verificar backup e restauração reais, schema e migrações autorizadas
- [ ] Homologar a produção e publicar versão estável

V3 permanece desativado por padrão. Antes de usar dados reais, consulte o [roteiro de homologação](docs/homologacao.md).

## Documentação

| Tema | Documentos |
| --- | --- |
| Aplicações | [Frontend](frontend/README.md) · [Backend](backend/README.md) · [Android](android/README.md) |
| Configuração e dados | [Autenticação Google](docs/python-auth-cutover.md) · [PostgreSQL / Neon](docs/neon-postgresql.md) · [Migração legada](docs/migracao-legado.md) |
| Publicação | [Gate, smoke tests e rollback](docs/publicacao-segura.md) |
| Mapa mental | [Mermaid no GitHub](docs/mapa-mental/README.md) · [Markmap](docs/mapa-mental/Murim-Mapa-Mental.md) · [Obsidian Canvas](docs/mapa-mental/Murim-Mapa-Mental.canvas) |
| Qualidade | [CI](docs/ci.md) · [Homologação](docs/homologacao.md) · [Auditoria](docs/auditoria.md) |
| Avatar/Arsenal V3 | [Guia do laboratório](frontend/experiments/avatar-v3/README.md) · [Plano e homologação](frontend/experiments/avatar-v3/ARSENAL-V3.md) |
| Produto e design | [Arsenal V2](docs/plano-arsenal.md) · [Avatar 3D](docs/avatar-3d.md) · [Checklist Avatar V2](docs/CHECKLIST-AVATAR-V2.md) · [Homologação Avatar V2](docs/HOMOLOGACAO-AVATAR-V2.md) · [Roteiro visual](docs/roteiro-visual-murim.md) · [Design system](DESIGN.md) |
| Contribuição com agentes | [AGENTS.md](AGENTS.md) |
