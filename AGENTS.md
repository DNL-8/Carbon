# Carbon — Murim | Instruções para agentes

> **Decisão de migração de 04/12/2026 (somente nesta branch):** o destino aprovado passa a ser React + Vite + TypeScript, Rust + Axum + SQLx, Cloudflare Pages + Render + Neon. Consulte [docs/MIGRACAO-RUST-VITE.md](docs/MIGRACAO-RUST-VITE.md). As seções históricas abaixo descrevem a stack legada e continuam válidas para sua manutenção durante a transição; a proibição anterior de substituir Next.js/FastAPI não se aplica à migração autorizada. Preserve os sistemas legados e as regras de segurança até homologação; não faça deploy, merge na main ou alterações no banco de produção sem aprovação explícita.

Aplicativo privado de saúde, atividades físicas e progressão RPG inspirado em Murim, destinado inicialmente a dez usuários. Priorize simplicidade, segurança, desempenho, baixo custo e manutenção. Este arquivo orienta o Codex e outros agentes a trabalhar no repositório, inclusive no Windows com PowerShell.

## 1. Regras de trabalho

- Antes de alterar arquivos, confira `git status --short`, leia este documento, instruções locais aplicáveis, READMEs e `DESIGN.md`, quando existir. Inspecione os componentes e contratos afetados.
- Preserve alterações do usuário, funcionalidades, padrões e identidade visual. Faça a menor alteração suficiente; reutilize código existente e evite arquivos, dependências ou abstrações redundantes.
- Respeite o escopo solicitado. Não reformule telas, troque a stack, execute operações destrutivas, publique alterações ou altere infraestrutura sem autorização correspondente.
- Trabalhe com os caminhos e comandos reais do checkout. Não presuma que o estado local coincide com o GitHub. Use `Get-ChildItem`, `Get-Content`, `git` e `rg`, quando disponível, para inspeção no PowerShell.
- Respeite o sandbox e as permissões do Codex. Não eleve privilégios, desative proteções ou instale ferramentas globais sem autorização.
- Para tarefas complexas, faça um plano curto, implemente, revise o diff e execute verificações proporcionais ao risco. Comunique bloqueios e achados fora do escopo sem corrigi-los indevidamente.
- Use português do Brasil nas respostas e documentação; preserve as convenções de nomes já adotadas no código.

## 2. Arquitetura e stack

| Área | Caminho e tecnologia |
| --- | --- |
| Web | `frontend/`: Next.js App Router, React e TypeScript; componentes compartilhados shadcn/ui, Tailwind CSS 4, Radix UI, Motion e Sonner na branch de migração. Material UI e Emotion removidos das dependências diretas; homologação pendente. |
| Gráficos | Recharts substituiu MUI X Charts na branch de migração; manter paridade e validar o build e a homologação. |
| API | `backend/`: Python, FastAPI, Pydantic e Authlib. |
| Persistência | PostgreSQL/Neon, SQLAlchemy e Alembic em `backend/`. |
| Android | `android/`: Kotlin, Jetpack Compose, Health Connect e Gradle wrapper. |
| Regras RPG | `src/`: tipos e regras compartilhadas; preserve a paridade com o backend. |
| Documentação | `docs/` e READMEs da raiz e de cada aplicação. |
| Testes e CI | pytest, Ruff, Playwright, Gradle e `.github/workflows/`. |

- Não reintroduza Vue, Nuxt, Nitro ou Better Auth. Não troque tecnologias sem autorização explícita.
- Mantenha o FastAPI responsável por autenticação, autorização, regras de negócio e persistência. O proxy Next.js encaminha chamadas de autenticação e API. Preserve contratos HTTP usados pela web e pelo Android.
- Ao alterar o OpenAPI, regenere os tipos web com `bun run generate:api` em `frontend/`; não edite manualmente o arquivo gerado.
- Prefira recursos nativos da stack. Reutilize TanStack Query onde cache, invalidação ou sincronização de estado remoto justificarem seu uso. Não imponha ARQ, Celery, Redis, filas externas, microsserviços ou Kubernetes sem necessidade comprovada e autorização.


### Stack-alvo aprovada em 29/11/2026

- Web: Next.js App Router (Turbopack), React, TypeScript, shadcn/ui, Tailwind CSS 4, Radix UI, Motion, Recharts, Sonner, TanStack Query, React Hook Form, Zod, OpenAPI Fetch e Iconify local (Solar Bold Duotone, Health Icons e Game Icons, com licenças).
- API e dados: Python, FastAPI, Pydantic, Authlib, SQLAlchemy, Alembic, Uvicorn, PostgreSQL/Neon.
- Android: Kotlin, Jetpack Compose, Health Connect, WorkManager, Gradle.
- Criação 3D sem Meshy: Blender, Blender Cloud para sessões autorizadas, bpy/Python, Geometry Nodes, Rigify, Mixamo opcional para animações com licença adequada, Cloth e Texture Paint. Remodelar ou substituir protótipos de personagens e equipamentos conforme a direção artística aprovada; reutilizar apenas o que atender à qualidade exigida. V3: 250 peças principais + 26 capas (276 itens), 30 conjuntos e 60 famílias planejadas. Preservar os 104 IDs legados, propriedade, benefícios e progresso; manter ou migrar contratos de rig, sockets, animações e encaixes com validação. Exportar GLB/glTF, validar com glTF Validator, otimizar com glTF Transform, Meshoptimizer, KTX2/Basis Universal e LOD conforme medições.
- Runtime 3D: Three.js, React Three Fiber, AnimationMixer, PBR e WebGL 2; Drei somente quando simplificar recursos existentes. V3 continua experimental até homologação artística, física e de desempenho.
- Integrações: Google OAuth, Gemini, Strava, Health Connect; avaliar Wger, Free Exercise DB, Open Food Facts, Open-Meteo, OpenAQ e Resend segundo necessidade, licença, custo, limites e privacidade. Não enviar dados pessoais a serviços não autorizados.
- Ferramentas: Bun, Turbopack, Biome, uv, Ruff, pytest, Playwright, axe-core, k6, CodeQL, Dependabot, GitHub Actions, pg_dump/pg_restore, age, Vercel e Neon.
- Rust é opcional, não uma dependência obrigatória: WebAssembly/wasm-bindgen no frontend ou PyO3/Maturin no backend somente após perfil de desempenho demonstrar ganho líquido, com fallback, testes e custo de manutenção justificados. Não substituir React/Next.js nem FastAPI por Rust; Cargo só se um módulo for realmente aprovado para implementação.
- Esta é a arquitetura de destino, não evidência de instalação ou homologação. Não instalar ferramentas redundantes, não usar Meshy no fluxo de modelagem, não adicionar serviços pagos sem aprovação. Não reintroduzir MUI/Emotion/MUI X na branch de migração; validar a substituição já implementada e executar CI completa no SHA final.

## 3. Ambiente local e comandos

Execute cada comando em seu diretório. As versões abaixo seguem a CI e os READMEs atuais; confirme os manifests e lockfiles do checkout antes de mudar versões. Preserve os lockfiles e use os gerenciadores já adotados.

| Área | Preparação e execução | Verificação |
| --- | --- | --- |
| `frontend/` | Node.js 24, Bun 1.4.5; `bun install --frozen-lockfile`; configure `MURIM_FASTAPI_ORIGIN` em `.env.local`; `bun run dev --port 38200`. | `bun run typecheck`; `bun run build`; `bun run test`. |
| `backend/` | Python 3.13, uv; `uv sync --locked`; configure `.env` privado conforme `.env.example`; `uv run uvicorn app.main:app --host 127.0.0.1 --port 38202 --no-access-log`. | `uv run ruff check .`; `uv run pytest -q`. |
| `android/` | JDK 17, Android SDK 35 e Gradle wrapper; configure `JAVA_HOME` e `ANDROID_HOME` quando necessário. | Windows: `.\gradlew.bat :app:testDebugUnitTest :app:assembleDebug`; Linux/macOS: `./gradlew :app:testDebugUnitTest :app:assembleDebug`. |

- Consulte [frontend](frontend/README.md), [backend](backend/README.md), [Android](android/README.md) e [CI](docs/ci.md) para detalhes. O APK debug fica em `android/app/build/outputs/apk/debug/app-debug.apk`.
- Para testes Playwright, use `bunx playwright install chromium` em `frontend/` se o navegador estiver ausente e a instalação for permitida. Não use credenciais reais.
- No Windows, use `$env:NOME = 'valor'` para variáveis de ambiente da sessão e `Remove-Item Env:NOME` para removê-las. Não copie comandos Bash com atribuições inline diretamente para PowerShell.
- Mantenha serviços locais em loopback; use PostgreSQL descartável para integração. Nunca aponte testes para produção.

## 4. Autenticação e segurança (obrigatório)

- Use Google OAuth2/OIDC com Authlib no FastAPI; preserve o fluxo documentado em [python-auth-cutover.md](docs/python-auth-cutover.md). Mantenha o cadastro fechado por padrão; permita cadastro Google automático apenas com GOOGLE_OPEN_SIGNUP=true, conforme decisão do proprietário. Não permita senha nem sessão autenticada de visitante. A demonstração visitante é exclusivamente local no frontend, sem API, dados reais ou persistência. Limite novas contas Google a dez usuários; preserve contas já vinculadas.
- Autorize identidades verificadas, cadastradas manualmente ou pelo primeiro login no modo aberto, vinculadas pelo `sub` do provedor a IDs internos distintos. Não associe contas automaticamente pelo e-mail.
- Diferencie autenticação (identidade) de autorização (acesso). Valide sessão, proprietário e permissões no servidor em toda operação protegida; não confie em IDs fornecidos pelo cliente. Teste isolamento entre as contas.
- Preserve tokens de sessão aleatórios, armazenamento de hash no servidor, expiração e revogação. Mantenha o prazo documentado (sete dias), logout efetivo e invalidação de sessões comprometidas. Authlib não substitui a implementação de sessões da aplicação.
- Web: use cookies `HttpOnly`, `Secure` em produção HTTPS e `SameSite` adequado ao fluxo. Restringir domínio/caminho conforme necessário. Não armazene tokens no `localStorage` ou `sessionStorage`.
- Valide `state`, `nonce` e PKCE nos fluxos OAuth aplicáveis, URIs de redirecionamento e origem exata das escritas. Proteja operações que alteram estado contra CSRF; não trate CORS como substituto. Não enfraqueça as políticas para contornar falhas locais.
- Android: preserve o contrato atual de ID token Google validado pelo FastAPI e cookie de sessão em armazenamento criptografado. Caso seja adotado um fluxo de código de autorização nativo, utilize PKCE (S256) e navegador de sistema; não presuma que PKCE já existe no fluxo Android atual. Nunca embarque client secret no APK.
- Valide entradas com Pydantic, use parâmetros SQL via SQLAlchemy, aplique menor privilégio e evite vazamento de informações em respostas, logs e capturas.
- Segredos, IDs autorizados, cookies, tokens e dados de saúde não devem entrar no Git. Use `.env` privado, variáveis de ambiente e secrets da CI; não mostre valores ao relatar configuração.

## 5. Banco de dados e Health Connect (obrigatório)

### PostgreSQL

- Preserve o schema, dados, backups, restrições de integridade e migrações SQL históricas. Crie revisões novas com Alembic; nunca modifique migrações já aplicadas em produção.
- Use a conexão direta em `MURIM_MIGRATION_DATABASE_URL`. Em banco preparado e existente, os comandos documentados são `uv run alembic upgrade head` e `uv run alembic check`. Antes de executar, confirme ambiente, destino, revisão e impacto.
- Reserve `MURIM_BOOTSTRAP_EMPTY=1` exclusivamente para banco comprovadamente novo e vazio. No PowerShell, configure a variável na sessão antes da execução e remova-a depois. Não a use em bancos existentes.
- Não execute migrations em produção, operações destrutivas, resets ou exclusões sem autorização explícita. Use transações, restrições e consultas vinculadas ao proprietário; avalie índices conforme necessidade real.

### Health Connect

- Preserve o fluxo atual de importação, deduplicação, lotes, permissões parciais e sincronização via WorkManager. O README documenta importação manual dos últimos 30 dias e sincronização em segundo plano quando permitida.
- Respeite revogação de permissões e troca de conta durante a coleta. Não confunda ausência de permissão com valor zero ou exclusão de registros.
- Para mudanças nessa integração, preserve ou implemente conforme o escopo: sincronização incremental com tokens por conta e conjunto de registros, recuperação de tokens expirados, processamento de inclusões/atualizações/exclusões, idempotência e avanço do checkpoint somente após confirmação persistente. Não considere esses recursos existentes sem verificar o código.
- Preserve mecanismos offline e retomada quando disponíveis; quando necessários, utilize persistência local protegida e reenvio idempotente com backoff. Não descarte dados pendentes silenciosamente nem misture registros de contas diferentes.
- Valide duplicatas, falhas de rede, atualização, exclusão, expiração de tokens, permissões parciais e troca de conta. Homologação de Health Connect requer aparelho físico com permissões concedidas.

## 6. Design e acessibilidade

- Preserve o tema Cultivo/Murim, a paleta e as cores semânticas das métricas de saúde, a composição minimalista, as bordas e animações discretas. Não redesenhe telas existentes sem solicitação.
- Quando existir, `DESIGN.md` é a referência visual principal, respeitando a acessibilidade e os requisitos explícitos. Na ausência dele, siga os tokens CSS, estilos globais e componentes compartilhados atuais.
- Shippori Mincho, Chakra Petch e bordas retas são diretrizes visuais solicitadas, não uma afirmação sobre a implementação atual. Preserve-as onde já existirem; não substitua automaticamente a tipografia ou os raios atuais para introduzi-las. Trate divergências como decisões de design a validar.
- Na branch de migração, reutilize os componentes no padrão shadcn/ui e Tailwind CSS com Radix UI, preservando os tokens existentes. Use Motion com movimento reduzido, Sonner apenas para notificações transitórias e Recharts para gráficos. Mantenha alertas persistentes acessíveis. Os seis pacotes legados foram removidos; não reintroduza MUI/Emotion/MUI X Charts para contornar regressões.
- Use Solar Bold Duotone para navegação, Health Icons para saúde e Game Icons para RPG; selecione SVGs locais via Iconify e registre licenças/atribuições. Evite dependência da API de ícones em runtime.
- Gere o lockfile com Bun real e preserve CSP, nonce, autenticação e isolamento de dados. Não declare a nova stack instalada antes de verificar os manifests, lockfile e build.
- Busque conformidade WCAG AA: contraste adequado, foco visível, navegação por teclado, rótulos acessíveis, semântica, estados não dependentes apenas de cor e respeito a movimento reduzido.
- Valide desktop e mobile, reflow, áreas de toque, textos longos e estados de carregamento, vazio, erro e sucesso. Mantenha consistência das unidades e cores nas métricas de saúde.

### Arsenal e progressão RPG

- No modo legado V2, preserve os 104 IDs, os dez IDs dos conjuntos, os quatro slots e a propriedade individual dos inventários; a expansão V2 mantém os 52 IDs anteriores. Evite renomear IDs para mudar nomes de apresentação.
- Mantenha o catálogo TypeScript em `src/utils/equipmentCatalog.ts` e o JSON FastAPI em `backend/app/data/equipment.json` equivalentes. Rode a paridade e as verificações visuais/econômicas descritas em [docs/ci.md](docs/ci.md).
- O backend define requisito, modalidade e preço. `buy` é a aquisição (compra ou resgate), `equip` exige posse. Preserve o bloqueio de progresso por usuário, a idempotência, o débito único de compras e o resgate sem débito. Não equipar automaticamente nem reemitir recompensas já possuídas.
- Preserve 15 recompensas (sete ranks e oito reinos), 87 compras e dois iniciais. Mudanças de preços ou bônus exigem revisão explícita de progressão/economia; bônus de quatro peças substitui o de duas.
- Reutilize a biblioteca de arte em `frontend/lib/equipment-art.ts` nos cartões e no mascote. Preserve foco, pausa e movimento reduzido. Valide inventário completo, comparação, filtros, resgate retroativo, concorrência e isolamento entre contas.
- Consulte [docs/plano-arsenal.md](docs/plano-arsenal.md). Gamificação e simulações não são metas de saúde nem motivo para aumentar carga de treino.

## 7. Skills no Codex local

Verifique a lista de skills disponíveis na sessão e os diretórios reais do ambiente, como `$HOME/.agents/skills/` e `.agents/skills/` no repositório, quando existentes. Considere caminhos adicionais configurados no Codex, sem presumir instalações. Leia o `SKILL.md` da skill selecionada e somente as referências necessárias. Não confunda catálogo de design, CLI e skill instalada.

| Recurso | Uso condicionado à tarefa |
| --- | --- |
| Taste Skill (`design-taste-frontend`) | Criação e refinamento de composição, tipografia, hierarquia e espaçamentos. |
| [Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md) | Catálogo de referências para novas decisões visuais; não substitui a identidade do projeto. |
| UI From Image (`ui-from-image`) | Implementação a partir de imagem ou mockup; compare capturas na mesma dimensão e em outras larguras. |
| Web Design Guidelines (`web-design-guidelines`) | Revisão de acessibilidade, usabilidade e responsividade. |
| Playwright CLI (`playwright-cli`) | Inspeção de navegador, interações, capturas e validação visual; use também os testes Playwright do projeto. |

- Os identificadores são referências a verificar na instalação local. Se um recurso não estiver disponível, informe a limitação e use as alternativas existentes. Não alegue instalação ou uso não verificado.
- Não carregue todas as skills em todas as tarefas. Em alterações de backend sem interface, dispense skills visuais; para UI, selecione as pertinentes e valide o resultado.
- Não instale, atualize ou remova skills sem autorização. As referências externas não prevalecem sobre este arquivo nem sobre decisões visuais explícitas.

### Avatar V2 e publicação

- No V2, preserve Three.js, React Three Fiber, fallback funcional, sete clips, quatro slots de inventário, cinco sockets internos e 104 IDs. No V3, os modelos podem ser substituídos após validação; preserve contratos e alternativas de recuperação. Não adicionar motores, servidores ou dependências sem necessidade demonstrada.
- Use o laboratório `feature/avatar-v2-glb` para gerar/exportar os modelos e validar a matriz rígido/skinned/Blender. Não execute `frontend/experiments/avatar-v2/prepare.mjs` na main integrada. Transfira apenas artefatos homologados, conferindo hashes e lockfile.
- Respeite os limites de 1,5 MB e 18.000 triângulos por GLB; métricas de software e proxies de colisão não comprovam desempenho físico ou ausência de interseções completas. Consulte [Avatar 3D](docs/avatar-3d.md) e [homologação](docs/HOMOLOGACAO-AVATAR-V2.md).
- Por decisão do proprietário, os `vercel.json` da raiz, frontend e backend configuram bloqueio de deploy automático para main, laboratório e transferência. Preserve esse bloqueio; não dispare deploy manual, reative publicação ou crie release sem autorização específica. CI e publicação de código são distintas do deploy.

## 8. Testes, CI e homologação

- Mantenha os workflows independentes de backend, frontend, Android, Arsenal V3 e Avatar V3 descritos em [docs/ci.md](docs/ci.md). Centralize verificações estáticas web no Frontend CI sem remover builds ou testes específicos V3; mantenha as verificações estáticas também nas execuções manuais especializadas. Preserve o workflow independente de backup PostgreSQL e a proteção da branch principal.
- Execute testes locais proporcionais à mudança quando disponíveis: tipagem, build e Playwright na web; Ruff e pytest no backend; testes unitários e build Gradle no Android. Durante a migração autorizada, não aguarde cada CI intermediária para avançar na branch de feature; não desative workflows, testes ou proteções. Antes de integrar à main, confirme todos os gates completos e jobs obrigatórios do SHA final, corrigindo falhas e revalidando.
- Preserve auditoria de dependências, contratos OpenAPI, oráculos RPG, integridade das migrations, autenticação, autorização, isolamento de dados, acessibilidade e funcionalidades críticas. Evite verificações redundantes; não invente scripts de lint inexistentes.
- Testes web e de integração devem usar PostgreSQL descartável em loopback e provedores simulados para Google, Gemini e Strava. Use exclusivamente dados sintéticos.
- Homologue serviços reais somente com ambiente autorizado e credenciais próprias para validação; teste Google e Gemini conforme a integração e Health Connect em dispositivo físico. Build e testes simulados não comprovam homologação real.
- Nunca declare testes aprovados sem executá-los. Informe comandos executados, resultados, falhas, verificações não realizadas e motivo.

## 9. Privacidade, saúde e direitos autorais

- Trate dados de saúde como dados pessoais sensíveis. Observe a LGPD, finalidade, minimização, base legal adequada, transparência, consentimento quando aplicável e possibilidade de revogação.
- Restrinja o acesso, proteja dados em trânsito e em repouso conforme o risco e preserve mecanismos de exportação, exclusão e retenção apropriada. Não inclua dados reais em testes, logs, relatórios, capturas ou serviços externos sem base legal e autorização pertinente.
- Gamificação deve favorecer hábitos saudáveis, descanso e recuperação. Não incentive sobrecarga, restrição alimentar perigosa, exercícios diante de sintomas ou punições que prejudiquem a saúde. Não apresente métricas ou IA como diagnóstico médico.
- Respeite licenças de código, fontes, imagens e demais ativos. A inspiração em Murim não autoriza copiar conteúdo protegido ou usar marcas de terceiros sem permissão.

## 10. Critério de conclusão

Revise `git diff --check`, `git diff` e `git status --short`; confirme que apenas arquivos autorizados foram alterados. Para tarefas exclusivamente documentais, valide referências, comandos, coerência e escopo, sem executar builds desnecessários. Ao concluir, informe o que mudou, verificações realizadas, limitações e pendências fora do escopo. Não faça commit, push ou deploy sem autorização aplicável.

### Avatar/Arsenal V3 integrado

A main contém V3 desde `0bbab99`. As regras de 104 IDs, quatro slots e orçamento V2 acima continuam aplicáveis ao modo legado; V3 preserva esses 104 IDs (78 principais e 26 cosméticos) e acrescenta 172 IDs principais, totalizando 250 equipamentos principais em cinco slots + 26 capas cosméticas = 276 itens. A preservação é de dados, não da geometria antiga. Preserve flag desligada por padrão, modo de recompensa reversível, transações por proprietário, rig/morphs, PBR e limites totais 350/200/100/50 mil triângulos. Não confundir pacote runtime de CI com deploy. Consulte [ARSENAL-V3.md](frontend/experiments/avatar-v3/ARSENAL-V3.md) antes de alterar V3. Não declarar aprovação artística ou física com base na CI.

## 11. Migração Carbon v1.0

O [roadmap](docs/ROADMAP-MIGRACAO.md) orienta a execução incremental autorizada. Preserve a main e as regras de publicação; registre checkpoints, commits, testes reais e bloqueios. As integrações de exercícios, ambiente e nutrição exigem revisão de licenças, limites e privacidade; calistenia deve usar recompensas idempotentes. Não introduza humor, ciclo menstrual ou pontuação do sono. Mantenha o V3 desligado até homologação física/artística e de assets. Não crie soluções provisórias redundantes se a stack definitiva puder ser instalada e validada.
