# Carbon — Migração Rust + Vite | Parte 1 / V0.1

Data da decisão: 04/12/2026. Base Git: `3f58f0c95a0f379f72e0fc579065e5af6ff7064f`. Escopo: dez usuários, projeto pessoal. Esta decisão de destino substitui as escolhas anteriores de Next.js/FastAPI como arquitetura final, sem autorizar sua remoção imediata. As demais regras de AGENTS.md permanecem vigentes.

## Arquitetura aprovada

- Web: React, Vite, TypeScript, Tailwind, shadcn/ui, React Router, TanStack Query; Chart.js como destino condicionado à paridade com Recharts. Preservar componentes, tokens, acessibilidade, Three.js/React Three Fiber, assets e licenças existentes.
- API: monólito modular Rust, Axum, Tokio, Tower HTTP, Serde, SQLx, PostgreSQL, tracing, Utoipa/OpenAPI. Manter contratos atuais web/Android. Dependências adicionais somente com justificativa.
- Android: Kotlin, Health Connect, WorkManager e contratos existentes.
- Hospedagem: Cloudflare Pages Free (dist), Render Free (Rust nativo), Neon Free. Sem serviços pagos, Redis, microsserviços ou Kubernetes. Limites gratuitos e cold start precisam ser validados.
- Dockerfile portátil para API; Compose opcional; Docker obrigatório para baseline visual fixada. GitHub Actions com gates independentes da hospedagem.

## Auditoria inicial do SHA base

- README e frontend/package.json confirmam Next.js App Router e React, não Nuxt. Recharts já está no manifesto; não remover antes de validar gráficos.
- backend/pyproject.toml confirma FastAPI, SQLAlchemy, psycopg, Authlib, Alembic e pytest. backend/alembic.ini usa murim_alembic_version.
- frontend/proxy.ts implementa CSP por nonce e cache privado; a saída estática Vite exige uma estratégia equivalente revisada, não a simples exclusão do proxy.
- AGENTS.md exige Google OAuth, cadastro fechado por padrão, limite de dez contas, identidade por sub, sessão opaca com hash/expiração/revogação, cookies HttpOnly/Secure, validação CSRF/origem e isolamento por proprietário. Preservar isso; não substituir automaticamente por JWT.
- CI frontend/backend utiliza PostgreSQL descartável, Bun, uv e Alembic; backend inclui oráculos RPG e prova de backup/restauração. Não desativar gates nem descartar testes.
- Consulta de workflows push no SHA base sem resultados; CI atual não confirmada. Sem checkout/execução local nesta etapa.
- Repositório GitHub está público; não incluir segredos, dumps reais, dados de saúde ou capturas reais.

## Parte 1 — Fundação e preservação

- [x] Identificar stack real e SHA base; registrar decisão aprovada.
- [x] Criar branch de migração separada.
- [ ] Conferir checkout, árvore completa, branches de trabalho e CI do SHA exato.
- [ ] Inventariar rotas Next, proxy, OpenAPI, endpoints, autenticação, integrações Google/Strava/Gemini, regras RPG, 3D, Android e schema/constraints/índices.
- [ ] Gerar baseline Playwright em container versionado (imagem fixada por versão/digest compatível com lockfile); fixtures exclusivamente sintéticas, fontes locais, viewport 1440x900 / 768x1024 / 390x844, animações desabilitadas e relógio/dados determinísticos. Cobrir login, visitante, dashboard, treino, saúde, RPG, arsenal e estados de erro/vazio; usar os nomes reais das rotas. Versionar tokens e política de tolerância visual.
- [ ] Validar backup/restauração em PostgreSQL descartável; não acessar produção nesta fase.
- [ ] Auditar dependências e CI, registrar achados; não afirmar aprovação sem evidência.
- [ ] Definir ADRs de autenticação e proxy: preferir origem única /api via adaptador de borda estritamente de transporte ou domínios próprios do mesmo site, validar cookies/CSRF/CORS, OAuth callbacks, CSP, cache no-store e Android. Não depender de cookies cross-site de pages.dev/onrender.com.
- [ ] Definir transição Alembic/SQLx: preservar todas as revisões e tabela histórica; comparar schema e validar baseline SQLx em bancos vazios e restaurados. Nunca executar baseline automaticamente em produção nem aplicar DDL dupla. SQLx em runtime pode preceder a troca do gerenciador de migrações.
- [ ] Registrar gates, evidências, comando de reprodução e plano de rollback. Não avançar à Parte 2 sem baseline e contratos aprovados.

## Parte 2 — Migração e integração

Criar aplicações candidatas isoladas (nomes sugeridos frontend-vite/ e backend-rust/), sem apagar frontend/ e backend/ atuais. Gerar lockfiles com ferramentas reais. Primeiro implementar health check sem dados e testes; depois API por domínio, comparando contratos OpenAPI, códigos HTTP, formatos, cálculos XP/Qi, idempotência, autorização e isolamento com a implementação Python. Migrar UI em fatias, reaproveitando React e estilos. Preservar Android, Google OAuth, sincronização Health Connect, importações, integrações, avatar e catálogo. Nunca rodar dois escritores incompatíveis. Gate: paridade visual/funcional, testes de segurança e banco descartável.

## Parte 3 — Homologação e publicação

Deploy de preview isolado, Cloudflare Pages (SPA fallback, headers, configuração pública sem segredos), Render (PORT, bind 0.0.0.0, health check, build Rust bloqueado, logs sem dados pessoais), Neon de teste com TLS e pool SQLx limitado. Medir cold start, fluxo OAuth, carga 10/20, retomada Android, backup/rollback. Revisar as franquias gratuitas e termos. Produção, mudanças DNS, migrações Neon reais, merge main e remoção de legado somente após aprovação explícita, CI completa e homologação. Preservar versão antiga para rollback.

## Portabilidade

Código de domínio sem SDK obrigatório de provedor; configuração por ambiente; API REST/OpenAPI; PostgreSQL padrão; adaptadores de deploy pequenos e separados; Docker opcional para API. Nenhum segredo em VITE_*; segredos somente backend. Não armazenar dados pessoais em caches CDN. Não publicar deploy nem alterar banco de produção por esta decisão documental.
