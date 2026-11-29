<div align="center">

<img src="frontend/public/assets/mascote-murim.svg" width="112" alt="Mascote guerreiro Murim">

# Murim — Fitness RPG & Saúde (Carbon)

**Treine no mundo real. Evolua seu personagem no jogo.**

![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?logo=nextdotjs) ![React](https://img.shields.io/badge/React-TypeScript-149ECA?logo=react&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white) ![Android](https://img.shields.io/badge/Android-Kotlin-7F52FF?logo=kotlin&logoColor=white) ![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel)

[![Backend CI](https://github.com/DNL-8/Carbon/actions/workflows/backend-ci.yml/badge.svg?branch=main)](https://github.com/DNL-8/Carbon/actions/workflows/backend-ci.yml) [![Frontend CI](https://github.com/DNL-8/Carbon/actions/workflows/frontend-ci.yml/badge.svg?branch=main)](https://github.com/DNL-8/Carbon/actions/workflows/frontend-ci.yml) [![Android CI](https://github.com/DNL-8/Carbon/actions/workflows/android-ci.yml/badge.svg?branch=main)](https://github.com/DNL-8/Carbon/actions/workflows/android-ci.yml)
[![Arsenal V3 CI](https://github.com/DNL-8/Carbon/actions/workflows/arsenal-v3-ci.yml/badge.svg?branch=main)](https://github.com/DNL-8/Carbon/actions/workflows/arsenal-v3-ci.yml) [![Avatar V3 CI](https://github.com/DNL-8/Carbon/actions/workflows/avatar-v3-ci.yml/badge.svg?branch=main)](https://github.com/DNL-8/Carbon/actions/workflows/avatar-v3-ci.yml) [![Security CI](https://github.com/DNL-8/Carbon/actions/workflows/security-ci.yml/badge.svg?branch=main)](https://github.com/DNL-8/Carbon/actions/workflows/security-ci.yml) [![Load CI](https://github.com/DNL-8/Carbon/actions/workflows/load-ci.yml/badge.svg?branch=main)](https://github.com/DNL-8/Carbon/actions/workflows/load-ci.yml) [![Release CI](https://github.com/DNL-8/Carbon/actions/workflows/release-ci.yml/badge.svg?branch=main)](https://github.com/DNL-8/Carbon/actions/workflows/release-ci.yml)

[**Acessar aplicativo**](https://carbon-web-nine.vercel.app) · [Android](android/README.md) · [Documentação](#documentação) · [Status](#status-do-projeto)

</div>

## Sobre o projeto

Murim é um aplicativo web e Android de treinos e saúde, mantido no repositório Carbon. Atividades reais alimentam duas trilhas de evolução: **Caçador (XP)** e **cultivo (Qi)**. O público inicial é de dez usuários; simplicidade, desempenho, segurança e baixo custo orientam as decisões técnicas.

## Prévia visual

Conheça o [app web](https://carbon-web-nine.vercel.app), o [Avatar 3D](docs/avatar-3d.md) e o [laboratório V3](frontend/experiments/avatar-v3/README.md). Capturas com dados sintéticos estão nos artefatos da [Frontend CI](https://github.com/DNL-8/Carbon/actions/workflows/frontend-ci.yml?query=branch%3Amain) e da [Android CI](https://github.com/DNL-8/Carbon/actions/workflows/android-ci.yml?query=branch%3Amain), quando disponíveis. A retenção é limitada; ainda não há galeria ou GIF permanente. O mascote acima é uma arte, não uma captura de tela.

## Funcionalidades

| Módulo | O que faz |
| --- | --- |
| 🏋️ Treinos | Catálogo, séries, cargas, repetições, descanso e histórico. |
| ⚔️ Progressão RPG | XP, Qi, níveis, missões, chefes, votos e conquistas. |
| 🛡️ Arsenal e avatar | Equipamentos, conjuntos e prévia 3D; V2 disponível, V3 experimental. |
| ❤️ Saúde e relatórios | Passos, sono, frequência cardíaca, calorias, peso, IMC e tendências. |
| 📥 Importação | Apple Health, Samsung Health, GPX, CSV e integração Strava. |
| 📱 Android | Sincronização dos dados autorizados do Health Connect. |
| 🔮 Oráculo | Assistente Gemini para treino e recuperação. |

> Métricas e respostas do Oráculo são informativas, não diagnósticos nem recomendações médicas individuais.

## Arquitetura

```mermaid
flowchart TD
    U[Usuários] --> W[Web · Next.js / React]
    U --> A[Android · Kotlin]
    HC[Health Connect] --> A
    W --> P[Proxy Next.js]
    A --> P
    P --> F[FastAPI · Python]
    F --> D[(PostgreSQL / Neon)]
    F <--> G[Google OAuth]
    F <--> S[Strava]
    F <--> I[Gemini]
```

| Camada | Stack e diretório |
| --- | --- |
| Web | `frontend/` · Next.js, TypeScript, Material UI, Emotion, MUI X Charts, TanStack Query |
| 3D | Three.js, React Three Fiber, Blender, GLB/glTF |
| API | `backend/` · Python, FastAPI, Pydantic, Authlib, SQLAlchemy, Alembic |
| Android | `android/` · Kotlin, Jetpack Compose, Health Connect, WorkManager |
| Regras e automação | `src/` · regras RPG compartilhadas; `scripts/` · testes, backup e publicação |
| Infraestrutura | Vercel (web/API), Neon, GitHub Actions; Bun, uv e Gradle |

O FastAPI concentra autenticação, autorização, regras de negócio e persistência. O diagrama representa a arquitetura, não uma certificação de homologação funcional.

## Como rodar localmente

Pré-requisitos: Git, Node.js 24, Bun 1.4.5, Python 3.13, uv, PostgreSQL 16+ e cliente OAuth Google. Para Android: JDK 17 e Android SDK 35. Use exclusivamente um banco de desenvolvimento isolado.

```bash
git clone https://github.com/DNL-8/Carbon.git
cd Carbon/backend
uv sync --locked
```

Crie `backend/.env` a partir de `.env.example` sem sobrescrever uma configuração existente (`cp` no Bash ou `Copy-Item` no PowerShell). Preencha:

| Variável | Configuração |
| --- | --- |
| `DATABASE_URL` | PostgreSQL de desenvolvimento |
| `APP_ORIGIN` | `http://127.0.0.1:38200` (HTTPS fora do loopback) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Cliente OAuth; callback: `http://127.0.0.1:38200/api/auth/callback/google` |
| `PYTHON_AUTH_SECRET` | Segredo aleatório de pelo menos 32 caracteres |
| `GOOGLE_OPEN_SIGNUP`, `GOOGLE_USERS` | Cadastro fechado por padrão; `true` permite autocadastro Google verificado. No modo fechado, vincule `sub` a IDs internos existentes e distintos conforme o [guia](docs/python-auth-cutover.md). |
| `ENABLE_WRITES`, `ENABLE_ARSENAL_V3` | Ambos `false` por padrão; habilite escritas apenas em ambiente preparado e mantenha V3 desativado até homologação. |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Opcionais; Oráculo |
| `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_SESSION_SECRET` | Opcionais; exigem HTTPS e segredo de sessão de pelo menos 32 caracteres |
| `MURIM_MIGRATION_DATABASE_URL` | Conexão direta, sem pooler, fornecida separadamente no terminal para o Alembic; ele não carrega `.env`. |

Crie previamente um banco novo e vazio. Configure a URL de migração privada na sessão, substituindo os exemplos; nunca use credenciais de produção. Execute em `backend/`:

```bash
# Linux/macOS (Bash)
export MURIM_MIGRATION_DATABASE_URL="postgresql://USUARIO:SENHA@127.0.0.1:5432/murim_dev"
MURIM_BOOTSTRAP_EMPTY=1 uv run alembic upgrade head && uv run alembic check
unset MURIM_MIGRATION_DATABASE_URL
```
```powershell
# Windows (PowerShell)
$env:MURIM_MIGRATION_DATABASE_URL = "postgresql://USUARIO:SENHA@127.0.0.1:5432/murim_dev"
$env:MURIM_BOOTSTRAP_EMPTY = "1"
uv run alembic upgrade head
Remove-Item Env:MURIM_BOOTSTRAP_EMPTY
if ($LASTEXITCODE -eq 0) { uv run alembic check }
Remove-Item Env:MURIM_MIGRATION_DATABASE_URL
```

**Atenção:** a flag de bootstrap serve apenas para banco vazio; para banco existente, use conexão direta sem essa flag e siga o [guia de migração](docs/migracao-legado.md). Pare se houver erro. A API usa `DATABASE_URL` do `.env`; a separação evita reutilizar inadvertidamente a conexão de runtime para migrações. Para provisionar contas no modo fechado, siga o [guia Google](docs/python-auth-cutover.md); no ambiente isolado, o autocadastro verificado é uma alternativa.

Inicie a API em `backend/` (ambos os sistemas):
```bash
uv run uvicorn app.main:app --host 127.0.0.1 --port 38202 --no-access-log
```
Em outro terminal, na raiz do checkout, entre em `frontend/`, crie `.env.local` a partir de `.env.example` e defina `MURIM_FASTAPI_ORIGIN=http://127.0.0.1:38202`.
```bash
cd frontend
bun install --frozen-lockfile
bun run dev --port 38200
```
Acesse **http://127.0.0.1:38200** · Swagger: http://127.0.0.1:38202/docs. Para compilar e testar o APK, siga o [guia Android](android/README.md).

## Testes e qualidade

| Área | Comandos (no diretório correspondente) |
| --- | --- |
| Backend | `uv run ruff check .` · `uv run pytest -q` |
| Frontend | `bun run lint` · `bun run typecheck` · `bun run build` · `bun run test` |
| Android | `./gradlew :app:testDebugUnitTest :app:assembleDebug` (Windows: `gradlew.bat`) |

Integrações exigem PostgreSQL descartável em loopback (`murim_fastapi_test`, `MURIM_TEST_DATABASE_URL`); Playwright usa provedores simulados. Consulte [CI](docs/ci.md) para preparação, CodeQL, auditorias, testes de carga k6 (10 e 20 usuários sintéticos, não produção) e [gate de publicação](docs/publicacao-segura.md). Após alterações OpenAPI, regenere os tipos com `bun run generate:api`.

## Status do projeto

- [x] Arquitetura web, API, PostgreSQL e Android integrada; CI da main aprovada na publicação.
- [x] Backup criptografado real, restauração isolada e migrações Alembic validadas; contagens dos registros preservadas no ensaio local.
- [x] Backend e frontend publicados no Vercel; health/readiness e página inicial respondendo com sucesso nos smoke tests diretos.
- [ ] Executar o workflow manual de Release CI e concluir homologação funcional com Google, Gemini e Strava reais.
- [ ] Validar Health Connect em dispositivo físico e os fluxos essenciais de ponta a ponta.
- [ ] Finalizar acabamento, clipping, pacote GLB e orçamento de desempenho móvel do Avatar/Arsenal V3 antes de ativá-lo.
- [ ] Concluir governança de licença, canal de segurança, privacidade e primeira release estável.

O Arsenal V3 permanece experimental, desativado por padrão. A prioridade é homologar a versão existente, não ampliar o catálogo. Publicação automática desabilitada; seguir [publicação segura e rollback](docs/publicacao-segura.md). [Web](https://carbon-web-nine.vercel.app) · [API](https://carbon-api-indol.vercel.app) · [Actions](https://github.com/DNL-8/Carbon/actions). Os checks refletem a última publicação validada, não monitoramento contínuo.

## Documentação

| Tema | Guias existentes |
| --- | --- |
| Aplicações | [Frontend](frontend/README.md) · [Backend](backend/README.md) · [Android](android/README.md) |
| Dados e autenticação | [Neon](docs/neon-postgresql.md) · [Google OAuth](docs/python-auth-cutover.md) · [Migração legada](docs/migracao-legado.md) |
| Avatar e Arsenal | [V2](docs/plano-arsenal.md) · [Avatar 3D](docs/avatar-3d.md) · [Homologação V2](docs/HOMOLOGACAO-AVATAR-V2.md) · [V3](frontend/experiments/avatar-v3/ARSENAL-V3.md) |
| Qualidade e operação | [CI](docs/ci.md) · [Homologação](docs/homologacao.md) · [Auditoria](docs/auditoria.md) · [Publicação e rollback](docs/publicacao-segura.md) |
| Design e projeto | [Design system](DESIGN.md) · [Mapa mental](docs/mapa-mental/README.md) · [Agentes](AGENTS.md) |

## Licença, segurança e privacidade

O repositório não possui licença explícita na raiz; não é apresentado como software de código aberto licenciado. A definição de licença e a revisão de direitos sobre temas e marcas de terceiros estão pendentes.

Login exclusivamente via Google, com cadastro fechado por padrão; sessões com hash no servidor, cookies protegidos e autorização por proprietário. Não envie segredos, tokens ou dados de saúde ao GitHub. Relate vulnerabilidades de forma privada ao mantenedor; ainda não existe `SECURITY.md` nem canal formal documentado.

O aplicativo armazena dados de conta, treinos, progressão e métricas de saúde autorizadas, que exigem proteção especial pela LGPD. O Oráculo envia ao Gemini a pergunta, perfil/progressão de jogo e resumo de treinos; carga e recuperação só são incluídas quando autorizadas na consulta. Health Connect sincroniza dados autorizados, com limitações de reconciliação descritas no [guia Android](android/README.md) e [homologação](docs/homologacao.md).

Política de privacidade, base legal, retenção e mecanismos completos de exportação/exclusão de dados pessoais ainda precisam de formalização e validação; não se declara conformidade integral com a LGPD. Use dados sintéticos em testes e siga o [guia de publicação](docs/publicacao-segura.md) para backup e recuperação.
