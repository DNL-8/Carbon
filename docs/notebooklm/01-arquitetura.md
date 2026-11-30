# Carbon — Arquitetura

Data de referência: 30/11/2026. Este documento é um recorte documental, não um relatório de produção em tempo real. Diferencie código versionado, testes comprovados, proposta e pendência. Não deduza que uma branch experimental esteja publicada. Não inclua credenciais, registros de saúde ou dados de contas reais.

## Objetivo e escopo
Carbon (Murim — Fitness RPG & Saúde) integra registro de treinos, indicadores informativos de saúde e progressão RPG de duas trilhas: Caçador (XP) e cultivo Murim (Qi). Público inicial do aplicativo fitness: dez usuários. O jogo pessoal é para um único jogador, sem multiplayer. Prioridades: simplicidade, baixo custo, segurança e manutenção. O Carbon Game é um laboratório separado, não uma reescrita do aplicativo fitness. Godot deve funcionar local-first; FastAPI/Neon são opcionais para sincronização e XP/Qi autorizados. Acesso online privado depende de controle de acesso, não apenas do endereço do site.

## Stack do aplicativo (main 6868fa8)
| Camada | Tecnologia e responsabilidade |
|---|---|
| Web | Next.js 16.4.6, React 19.3.1, TypeScript 5.9.3; Tailwind 4, shadcn/ui, Radix, Motion, Recharts, Sonner, TanStack Query, Zod |
| Avatar | Three.js 0.186.0, React Three Fiber 9.8.2 e GLB |
| API | FastAPI/Python, Pydantic, Authlib, SQLAlchemy 2, Alembic, psycopg |
| Banco | PostgreSQL/Neon |
| Android | Kotlin, Jetpack Compose, Health Connect, WorkManager |
| Ferramentas | Bun 1.4.5, uv, Gradle, GitHub Actions, Playwright, pytest, Ruff |
| Hospedagem | Vercel para web/API; Neon para persistência |

Fluxo: web/Android → proxy Next.js → API FastAPI → PostgreSQL. Google OAuth/OIDC autentica; API autoriza por proprietário. Integrações documentadas incluem Strava, Gemini e Health Connect; disponibilidade real de provedor/dispositivo exige homologação. README contém registros históricos de migração: para dependências atuais prefira manifestos do SHA acima. A main não equivale à revisão implantada em produção.

## Segurança e privacidade
Sessões com hash no servidor, cookies protegidos, validação de origem das escritas, autorização por conta. Segredos exclusivamente em variáveis privadas. Flags de escrita e Arsenal V3 são controladas; não ativar V3 sem homologação e autorização. O jogo não deve consultar Neon diretamente nem receber dados clínicos desnecessários. Dados de saúde são sensíveis; o aviso PRIVACY.md não certifica conformidade LGPD integral. Direitos, retenção e canal formal ainda precisam ser definidos. O Oráculo não é diagnóstico médico.

Banco: DATABASE_URL para runtime e MURIM_MIGRATION_DATABASE_URL (conexão direta) para migração. Backup criptografado e restauração isolada antes de publicar; não usar bootstrap de banco vazio na produção. Teste sintético não comprova restauração do backup real. Deploy automático bloqueado; publicação manual e rollback autorizados, com SHA e IDs de deployments verificados.

## Fontes primárias
- [README](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/README.md)
- [Manifesto web](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/frontend/package.json)
- [Manifesto Python](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/backend/pyproject.toml)
- [Neon e migrações](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/docs/neon-postgresql.md)
- [Autenticação](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/docs/python-auth-cutover.md)
- [Segurança](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/SECURITY.md) e [privacidade](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/PRIVACY.md)
- [Publicação e rollback](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/docs/publicacao-segura.md)

- [Decisão single-player](https://github.com/DNL-8/Carbon/blob/e08c96fa51c27554e0ca7cf8aae2c2abd540a705/game/STACK.md)

## Perguntas para o notebook
- Desenhe as fronteiras de confiança e identifique responsabilidades de cada camada.
- Diferencie migração de código, migração do banco e publicação.
- Liste riscos e decisões pendentes, citando fontes; não presuma que CI é prova de segurança absoluta.
