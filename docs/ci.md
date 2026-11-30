# Murim CI

## Workflows independentes

| Workflow | Responsabilidade |
| --- | --- |
| backend-ci.yml | PostgreSQL descartável, oráculos RPG, Alembic, Ruff, pytest, pip-audit, Docker, backup e restauração de teste. |
| frontend-ci.yml | OpenAPI, Bun Audit, Biome, TypeScript, build e Playwright desktop/mobile. |
| android-ci.yml | Kotlin, testes unitários, emulador Health Connect e APK debug. |
| arsenal-v3-ci.yml | Catálogo, economia, downgrade/upgrade Alembic, persistência e navegador com V3 ativo. |
| avatar-v3-ci.yml | Blender, geometria, compressão GLB, prévia e integração com assets reais. |
| security-ci.yml | Auditoria de dependências e CodeQL. |
| load-ci.yml | Carga autenticada com 10/20 usuários e integridade PostgreSQL. |
| release-ci.yml | Testes do gate de publicação; preflight e smoke públicos manuais. |

Frontend CI centraliza lint e typecheck em pushes e PRs. Os workflows V3 preservam build e testes de navegador específicos; quando acionados manualmente, executam também as verificações estáticas para manter autonomia. O Arsenal mantém o artefato OpenAPI; o Avatar usa o contrato versionado validado pelo Frontend CI. Não excluir esses testes por mudança de filtros sem garantir a execução da CI responsável.

O Android usa origem fictícia no APK e fixtures sintéticas. A rotina de backup PostgreSQL criptografado continua independente. Não altere a proteção da main. Testes nunca usam produção.

## Segurança

`security-ci.yml` concentra pip-audit e Bun Audit com os critérios existentes e acrescenta CodeQL para Python e JavaScript/TypeScript. CodeQL executa em PRs para main, pushes na main, execução manual e rotina semanal; auditorias de dependências também executam em pushes relevantes de feature. A permissão de escrita de alertas limita-se ao job CodeQL. Os gates antigos de auditoria permanecem durante a primeira homologação para evitar regressão; remover duplicação somente após confirmar a aprovação do novo workflow. A configuração do Dependabot cobre Bun, uv, Gradle, Docker e GitHub Actions; não implica atualização automática nem comprova cobertura de alertas Android. Trate achados de segurança antes da publicação; execução bem-sucedida do CodeQL não comprova ausência de vulnerabilidades. Não alterar configurações do repositório, segredos ou produção.

## Carga e concorrência

`load-ci.yml` executa k6 1.0.0 com 10 e 20 usuários virtuais, em jobs separados, cada qual com PostgreSQL descartável e API FastAPI em loopback. Usa sessões emitidas pelo serviço de autenticação para contas sintéticas, sem acessar Google, Gemini ou Strava. A fixture pré-provisiona identidades vinculadas em banco descartável vazio, após verificar loopback, nome do banco, configuração de teste e CI; isso permite 10/20 usuários mais observador sem modificar o limite de novos cadastros Google da aplicação. Exercita perfil, painel, progresso, saúde e compras concorrentes V3, validando identidade e persistência. Verifica no banco um único débito por proprietário e uma conta observadora intacta. Limites iniciais: 30 segundos por cenário, nenhum erro HTTP ou check reprovado, p95 abaixo de 1 segundo, p99 abaixo de 2,5 segundos e ao menos um ciclo por usuário em média, além de compra confirmada de todos os usuários. Os limites são objetivos de homologação local, não SLA de produção. Não testa renderização, rede pública ou Neon real. Resumos k6 são artefatos; tokens sintéticos temporários nunca são publicados.

### Resultado histórico de referência

[Load CI — execução 46242103454](https://github.com/DNL-8/Carbon/actions/runs/46242103454), com PostgreSQL descartável e FastAPI local:

| Indicador | 10 usuários | 20 usuários |
| --- | ---: | ---: |
| Requisições | 2.016 | 4.032 |
| Latência p95 | 29,57 ms | 40,77 ms |
| Latência p99 | 70,40 ms | 106,07 ms |
| Erros HTTP | 0% | 0% |
| Checks aprovados | 100% | 100% |

Um único débito por proprietário e conta observadora intacta. Não representa desempenho do Neon/Vercel em produção, rede pública ou renderização 3D. Ver [publicação segura](publicacao-segura.md).

## Caches de dependências

- Python: cache de downloads e builds do uv (`~/.cache/uv`), indexado por sistema, arquitetura, Python 3.13 e hash de `backend/uv.lock`.
- Web: cache de pacotes Bun (`~/.bun/install/cache`), indexado por versão Bun 1.4.5, sistema, arquitetura e hash de `frontend/bun.lock`.
- Playwright: cache dos binários Chromium em `~/.cache/ms-playwright`, indexado por sistema, arquitetura e hash de `frontend/bun.lock`. A instalação com `--with-deps` continua obrigatória para instalar dependências de sistema e assegurar disponibilidade.
- Avatar: mantém os caches de pacotes apt para Blender/NumPy e de ferramentas Python/npm do laboratório; compartilha os caches web acima.
- Android: mantém o cache gerenciado por `gradle/actions/setup-gradle`.

Não cachear segredos, bancos, ambientes virtuais, node_modules, builds da aplicação ou artefatos GLB como substituto de homologação. As instalações bloqueadas, auditorias e testes permanecem obrigatórios. Meça cache hit/miss e duração de jobs em execuções sucessivas antes de afirmar ganhos.

## Verificações do Arsenal

A partir da raiz, com Node.js 24:

```sh
node scripts/check-fastapi-equipment.mjs
node scripts/check-equipment-art.mjs
node scripts/check-arsenal-economy.mjs
```

O primeiro script valida catálogo legado V2, 104 IDs, 26 peças por slot, modalidades, conjuntos e emite o oráculo TypeScript; a CI redireciona o JSON para `MURIM_EQUIPMENT_ORACLE` e o pytest confronta o resultado com FastAPI. Os demais verificam cobertura das 33 famílias/encaixes e cenários econômicos. A suíte PostgreSQL inclui compras e resgates repetidos/concorrentes; Playwright cobre paginação, prévia, resgate, equipar e mascote.

Os sete workflows de homologação disparam em pushes para main e feature/**, PRs para main e execução manual. O workflow reutilizável `ci-changes.yml` avalia o diff completo de pushes em feature: documentação isolada não inicia as suítes pesadas; alterações exclusivamente em android/ iniciam apenas Android; demais caminhos executam todas as suítes por segurança, inclusive dependências compartilhadas. PRs, main e execução manual sempre executam todas as verificações do workflow acionado. Push inicial ou diff indisponível executa por segurança. Confira todos os sete workflows e jobs obrigatórios no SHA do PR em [Actions](https://github.com/DNL-8/Carbon/actions). CI não implica deploy nem homologação física.

## Publicação

Consulte o [procedimento de publicação segura e rollback](publicacao-segura.md). Release CI testa o gate em PRs, e a execução manual na main exige os sete workflows e os 20 jobs de homologação do SHA exato. Nenhum deploy é disparado pelo gate.

## Evidências visuais de homologação

O fluxo Playwright registra capturas das telas principais usando somente fixtures sintéticas, e `tests/arsenal-visual.spec.ts` verifica a prévia e o encaixe das 104 peças legadas V2, uma captura por família visual e a preservação de posse/equipamento. As imagens ficam no artefato `murim-web-homologacao` por sete dias; a inspeção humana das imagens continua necessária. Não execute a coleta com credenciais reais nem publique dados de saúde.

## Laboratório Avatar V2

O workflow `.github/workflows/avatar-v2-lab.yml` testa a branch `feature/avatar-v2-glb` quando o frontend, `src/` ou o workflow muda, e aceita execução manual. Matriz rigid/skinned/blender: orçamento GLB, sockets, rig, materiais, lint, typecheck, build e Playwright desktop/mobile; em seguida, integração autenticada do Arsenal. `.github/workflows/avatar-v2-blender.yml` verifica a exportação pelo Blender. Artefatos incluem capturas, relatórios de trajetórias e pacote de integração. Último candidato integrado: `c36846f`, [46173361553](https://github.com/DNL-8/Carbon/actions/runs/46173361553), 4/4 jobs aprovados; transferência [46174356809](https://github.com/DNL-8/Carbon/actions/runs/46174356809) conferiu hashes. Não executar `prepare.mjs` na main. Testes usam dados sintéticos. FPS do Chromium com SwiftShader não mede o hardware móvel real. Não realizar deploy; os arquivos Vercel versionados desabilitam deploy automático das branches main, laboratório e transferência, com efetividade a confirmar.

## Gates finais da migração

CI completa concentrada no SHA final; manter workflows intermediários ativos e corrigir regressões sem reduzir cobertura. V3: validar 276 IDs (104 legados), cinco slots e capas, ambos os personagens, transações, rig/GLB, LOD, fallback e compatibilidade cruzada. Testes de software não certificam acabamento artístico ou FPS físico. Verificar backup/rollback descartável e k6 10/20; manter produção e flag V3 inalteradas até aprovação.

## Gate CSP da migração UI

O diagnóstico de 0964d8a detectou diretivas script-src e style-src-elem em desktop/mobile durante a suíte com axe. A nova verificação isolada sem axe percorre login, ficha, início e diálogo de personalização até salvar; registra somente categorias de violação, estágio, caminho de chunk estático e linha/coluna (sem conteúdo, parâmetros, nonces ou identificadores), publica JSON em murim-web-homologacao e reprova se houver violação CSP efetiva. Não desativar o teste nem flexibilizar CSP para obter verde. Se a suíte com axe continuar sinalizando violações após o teste dedicado passar, identificar a origem e documentar o resultado antes da publicação.

Resultado do gate CSP: SHA `a0eb665`, [Frontend CI](https://github.com/DNL-8/Carbon/actions/runs/46391081092), 44 aprovados e 8 pulados. Relatórios desktop/mobile isolados e com axe sem violações. Os demais sete workflows também passaram. Manter patch Sonner, Zod jitless e nonce Radix; validar novamente ao atualizar dependências. Registro documental não substitui checks do SHA posterior.
