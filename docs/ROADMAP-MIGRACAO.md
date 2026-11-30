# Roadmap de migração Carbon v1.0

Base: `00060a434a4425289dbab67f80eca9c5d9edd1f7`. Branch: `feature/shadcn-migration`. Público: 10 usuários.

## Checkpoint inicial

- [x] Branch criada e HEAD conferido.
- [x] Manifesto frontend inspecionado: MUI 7, Emotion e MUI X Charts 8 ainda presentes; Next, React, TypeScript, TanStack Query, Zod, React Hook Form e Three.js preservados.
- [x] Inventário dos imports legados e tokens; git grep nas áreas rastreadas da UI aprovado, AGENTS.md, README e DESIGN.md revisados.
- [x] Configurar Tailwind, shadcn/ui, Radix e gerar bun.lock com Bun real; manter MUI durante transição.
- [x] Implementar migração dos componentes e páginas, Recharts, Sonner e Motion; retirar seis dependências diretas e gerar lockfile Bun real, com typecheck aprovado.
- [ ] Confirmar homologação de acessibilidade, CSP, build, Playwright e regressões no SHA final; inspeção visual humana e hardware físico pendentes.
- [x] Ícones locais Solar Bold Duotone, Health Icons e Game Icons via Iconify; licenças e atribuições (nove SVGs, créditos no Perfil).
- [ ] Wger, Free Exercise DB, Open Food Facts, Open-Meteo, OpenAQ; reaproveitar Strava, Gemini e Health Connect; validar limites e privacidade.
- [x] Calistenia: árvore, ranks F–S, séries, isometria, recordes, missões, XP/Qi idempotentes (CI aprovada; produção e hardware físico pendentes).
- [ ] Avatar/Arsenal V3: desenvolver/refinar dois personagens e 276 itens (250 principais + 26 capas) em Blender, sem Meshy; preservar IDs, economia e fallback; validar rig, encaixes, GLB, LOD e hardware; flag de produção desligada até homologação.
- [ ] Saúde e nutrição: sem humor, ciclo menstrual ou pontuação do sono.
- [ ] CI por SHA: frontend/backend/Android, Arsenal/Avatar, CodeQL, auditorias, k6 10/20, backup e rollback em ambiente descartável.
- [ ] Homologação final e preparação da release; sem deploy automático ou alterações de produção.

## Evidências e retomada

Consulta de workflows do SHA base não retornou execuções; não há aprovação comprovada para este SHA. Nenhum teste novo foi executado. Próximo passo: inventário de imports e preparação de dependências em ambiente com Bun e checkout real. Não fabricar lockfile. Executar verificações proporcionais durante a migração e CI completa no SHA final; usar expected_sha quando disponível. Registrar SHA, arquivos, testes e links a cada incremento. Skills visuais condicionadas à disponibilidade. Não modificar secrets, Neon real ou proteção de branches.

## Progresso da fundação visual

- `f81176c`: tokens semânticos compatíveis com MUI.
- `6ac28d6`: controles de login desacoplados do MUI, ainda sem homologação.
- `c784b19`: AGENTS.md alinhado ao destino autorizado.
- `7d83bb3`: manifestos e lockfile gerados pelo [runner Bun](https://github.com/DNL-8/Carbon/actions/runs/46317788698), conferidos byte a byte na transferência.
- Incremento atual: PostCSS/Tailwind v4, configuração shadcn, aliases, cn e Button com Radix/CVA; login utiliza o novo Button. Preflight omitido enquanto MUI CssBaseline existir. A detecção Tailwind é limitada a components/ui até revisar colisões com classes legadas. Workflow temporário de dependências removido; CI normal preservada.
- Build, lint, tipagem, Playwright, revisão visual e CSP pendentes. CI completa concentrada no final conforme autorização; não desativar workflows ou gates.

## Navegação e alertas

- Migração dos links de navegação, botão de saída, indicador de XP e alertas persistentes do shell para componentes compartilhados da nova UI. Mantidos href, histórico, atalhos de abertura de links e foco; demais controles MUI permanecem temporariamente.
- CI intermediária do SHA `b4dee0b`: [Load CI](https://github.com/DNL-8/Carbon/actions/runs/46318032842) falhou nos dois cenários durante provisionamento de contas sintéticas (`403 Limite de usuarios atingido`), antes de executar k6. Corrigir fixture descartável sem relaxar limite de produção, nem reduzir usuários/cobertura. Build e testes do novo incremento pendentes.

## Correção de carga

Fixture de k6 pré-provisiona identidades sintéticas vinculadas exclusivamente no PostgreSQL descartável vazio (guardas existentes preservadas), depois emite sessões pelo serviço de autenticação normal. Limite de cadastro Google de dez usuários permanece intacto. Matriz 10/20 e observador preservados. Revalidação pendente no SHA deste incremento.

## Visitante e catálogo

Modo visitante e catálogo de treinos migrados integralmente dos imports MUI para componentes compartilhados Button, Alert, Badge, Input e Tabs (Radix). Mantidos comportamento local sem API, filtros, busca, rótulos e ações. CSS global de transição preserva layout e não ativa Preflight. Build, testes de teclado, acessibilidade e regressão visual pendentes.

## Perfil e reenvio de treinos

- Perfil e pendências offline migrados sem imports MUI; mantidos React Hook Form, Zod, campos opcionais, API, identificação por proprietário e confirmação de descarte. Select HTML nativo com área de toque de 44px e rótulos/erros associados.
- SHA `d2ae9c4`: Load CI aprovado com os dois jobs k6 10/20; Backend, Android, Security e Release aprovados. Frontend, Avatar e Arsenal falharam em helper Playwright que ainda exigia ausência do botão visitante, em conflito com a demonstração autorizada. Helper atualizado para verificar botão e ausência de sessão autenticada; teste visitante independente preservado, sem reduzir cobertura. Revalidação pendente; outras falhas eventualmente remanescentes devem ser corrigidas.

## Saúde e sincronização

- Abas de saúde, filtros de período/origem/métrica, Health Connect, Strava e importação manual migrados para componentes Radix/HTML compartilhados. Contratos, consentimento OAuth, processamento em lotes, deduplicação e estados mantidos; gráficos MUI e formulário de peso ainda presentes.
- Runner temporário somente leitura gera manifesto e lockfile reais para Recharts 3, Motion 12 e Sonner 2. Incorporar somente após sucesso e conferência de bytes; remover workflow temporário depois. Testes finais pendentes.

## Gráficos e dependências complementares

- Recharts 3.11.3, Motion 12.43.0 e Sonner 2.0.8 resolvidos pelo [runner Bun](https://github.com/DNL-8/Carbon/actions/runs/46319786777); manifesto e lockfile transferidos sem editar manualmente. Workflow temporário removido.
- Gráficos de atividade e peso migrados para Recharts, preservando valores ausentes, eixo temporal de pesagens, unidades, histórico textual, contraste e animação desabilitada. MUI X ainda permanece no manifesto até inventário e remoção final. Motion e Sonner ainda precisam ser integrados nos componentes. Build, CSP e testes visuais pendentes.

## Arquitetura aprovada — 29/11/2026

Stack-alvo consolidada em AGENTS.md; manter Next.js/React/FastAPI/Neon/Kotlin. Blender sem Meshy, com automação Python, Rigify, animações e otimização GLB conforme licença e validação. Rust exclusivamente opcional após perfil de desempenho e justificativa de manutenção. Nenhuma instalação adicional nesta revisão documental.

- Evidência do SHA `bcb4a3e`: sete de oito workflows aprovados; [Frontend CI](https://github.com/DNL-8/Carbon/actions/runs/46319919944) teve 38 testes aprovados e dois falhos pelo seletor `#health-evolucao` após migração Radix. Corrigir teste/contrato de acessibilidade sem enfraquecer cobertura; verificar outras falhas no próximo run.
- Continuar migração visual, concluir Motion/Sonner/ícones, integrações, calistenia e Avatar/Arsenal conforme checklist. Não iniciar reescrita de framework ou integração Rust sem necessidade comprovada.

## Plano definitivo de execução

> **Diretriz vigente (29/11/2026):** Avatar/Arsenal V3: 250 equipamentos principais (50 por slot: elmo, peitoral, calça, botas e arma) + 26 capas cosméticas = 276 itens. Os 104 IDs legados são compatibilidade de dados, não limite de catálogo nem obrigação de preservar geometria. Remodelar ou substituir protótipos dos dois personagens e equipamentos em Blender, sem Meshy; manter identidade artística, IDs, propriedade, economia, progresso, contratos, fallback e compatibilidade cruzada. Rig/sockets/LOD devem ser validados antes de ativar V3.

1. Finalizar páginas shadcn, Motion/Sonner/ícones; corrigir regressão de aba Saúde e remover legado após paridade.
2. Validar integrações e privacidade; implementar calistenia F–S, recordes/isometria e XP/Qi idempotentes.
3. Refinar ou substituir modelos no Blender/Python/Geometry Nodes; Rigify, Mixamo opcional, Cloth, PBR, GLB, glTF Transform, Meshoptimizer, KTX2 e validador conforme necessidade. Manter limites totais 350/200/100/50 mil, compatibilidade e 30 conjuntos/60 famílias como metas de arte.
4. Homologar hardware físico, Android/Health Connect, segurança, backup/rollback e k6 10/20. CI completa no SHA final; não ativar V3 nem publicar produção sem autorização e gates aprovados.

## Modo foco e regressão Saúde

Restaurados os IDs públicos das abas Saúde e relações aria-controls/aria-labelledby em ambos os sentidos, sem afrouxar teste existente; assertions adicionais no fluxo desktop/mobile. Modo foco migrado de MUI para Button, Alert, Input, Progress e Dialog Radix com overlay e restauração de foco; regras de treino, persistência, timer e Avatar V2 mantidas. Revisão estática do diff; build e Playwright ainda não confirmados. Skills solicitadas não localizadas na lista instalada deste ambiente; guia React Best Practices disponível consultado. CI completa ao final.

## Peso, missões, conquistas e Oráculo

Removidos imports diretos MUI de weight.tsx, missions.tsx e oracle.tsx. Campos RHF/Zod com labels, aria-invalid e mensagens associadas; diálogos Radix preservam bloqueio em mutação, foco de retorno e confirmação de penalidade. Checkbox nativo mantém consentimento explícito, inicialmente desmarcado e resetado após envio/erro. Mantidos API, cache, idempotência dos votos, recompensas e fallback. Revisão estática; build/Playwright do novo SHA pendentes. CI intermediária do modo foco ainda em execução na consulta; CI completa no final. As cinco skills externas solicitadas não constam na lista instalada; React Best Practices consultada.

## Visualizadores Avatar V2 e V3

Controles dos dois visualizadores migrados para Button/Alert/NativeSelect e HTML sem imports MUI. Mantidos carregamento dinâmico, Canvas, GLBs, rig, animações, diagnóstico local, limites LOD, fallback, atributos data-* e flag experimental. Testes de seleção de qualidade V3 adaptados para select nativo (mesmos valores e asserts de orçamento/carregamento). Revisão estática; validação CI pendente. SHA 4f1c3f7 teve cinco workflows aprovados e três cancelados; não equivale a homologação. Arsenal clássico e V3 ainda precisam migrar os painéis de catálogo. React Best Practices consultada; cinco skills solicitadas ausentes na lista instalada.

## Painéis Arsenal clássico e V3

Migrados os catálogos clássico e V3 para controles compartilhados, Tabs Radix, filtros nativos, Badge, paginação acessível e diálogo de mudança de modo. Preservadas regras de aquisição, filtros, preview, loadouts, transações, IDs, 276 itens V3 e fallback. Testes de seleção de personagem/qualidade atualizados para selectOption, sem eliminar asserts. Revisão estática; build e Playwright pendentes. React Best Practices consultada; cinco skills externas solicitadas não localizadas. CI completa no final.

## Painel principal e personalização

Migrados murim.tsx e warrior-avatar.tsx para Button/Dialog Radix, select e controles nativos, preservando radios/switches acessíveis, foco, gravação de aparência por conta, câmera, fallback e equipamentos cruzados. No SHA 15570af, sete de oito workflows passaram (Arsenal, Avatar, Android, backend, segurança, carga e release); [Frontend CI](https://github.com/DNL-8/Carbon/actions/runs/46324779971) registrou 38 aprovados, 8 pulados e 2 falhas no teste de importação de saúde por click em option de select nativo. Ajustado para selectOption sem remover asserts de GPX inválido, deduplicação, importação e consentimento. Build/testes do novo SHA pendentes. React Best Practices consultada; cinco skills externas solicitadas não encontradas. CI final concentrada no término.

## Editor de treinos personalizados

Migrado custom-workouts.tsx para Button, Input, NativeSelect, Textarea, Alert e Dialog Radix. Mantidos RHF/Zod, useFieldArray, valores opcionais, checkbox unilateral, IDs de rascunho, API PUT/DELETE, confirmação e histórico. Labels e erros associados; foco de retorno após diálogo. Revisão estática; validação do SHA pendente. React Best Practices consultada. CI completa no final.

## Motion e Sonner

Integrados MotionConfig com reducedMotion=user e nonce existente, LazyMotion/domAnimation e animação discreta do resumo de treino (sem esconder conteúdo); Toaster Sonner com CSS local importado, português, notificação curta ao salvar aparência e ID estável. Erros inline, feedback de treino e consentimento permanecem. Teste de confirmação adicionado. CSP do proxy não foi modificada; compatibilidade efetiva de estilos Sonner/Radix, build e Playwright precisam ser verificados no SHA. Referências: https://motion.dev/docs/react-motion-config e https://github.com/emilkowalski/sonner. React Best Practices consultada; cinco skills solicitadas não encontradas. Próximos: Iconify, retirar provider MUI, lockfile real e homologação final.

## Correção Sonner

Os jobs Frontend e Arsenal do SHA 7c0431c falharam no TypeScript (TS2322): ToasterProps não declara closeButtonAriaLabel. Removida somente a prop incompatível, preservando botão de fechar com rótulo padrão da biblioteca e o container em português. Nova validação pendente; nenhuma flexibilização de CSP ou redução de testes. [Frontend CI](https://github.com/DNL-8/Carbon/actions/runs/46382835598).

## Ícones locais

Nove SVGs reais das coleções Solar Bold Duotone (CC BY 4.0), Health Icons (CC0) e Game Icons (Lorc, CC BY 3.0), obtidos de revisões fixadas do Iconify e convertidos para atributos SVG JSX; navegação principal e engrenagem sem emoji, sem requisição externa, com nomes acessíveis existentes. Créditos em Perfil e docs/ICON-LICENSES.md. Preservado o commit concorrente f965f67 de correção Sonner. Build/Playwright do novo SHA pendentes. Próxima etapa provider MUI/lockfile.

Complemento de ícones: reaproveitado AppIcon publicado no SHA 399aaa0 para as engrenagens do Arsenal clássico e V3; mantidas as nove geometrias existentes, as atribuições e os labels de acessibilidade. Nenhum catálogo adicional nem nova dependência. Revisão estática; validação do SHA pendente.

## Remoção do Provider MUI

Retirados AppRouterCacheProvider, ThemeProvider, CssBaseline e GlobalStyles. Tokens existentes movidos para CSS estático (mesmas cores, fontes e aliases semânticos); baseline explícito mantém box-sizing, fundo e tipografia sem Preflight global. QueryClient, sessão entre abas, Motion com nonce e Sonner preservados. Removidos seletores .Mui e migrado template histórico Avatar V2 para não reintroduzir MUI; script antigo continua protegido contra reaplicação em runtime integrado. Dependências e bun.lock ainda intactos até geração real e validação. React Best Practices consultada; cinco skills externas não localizadas. Build e testes pendentes, CSP inalterada.

## Limpeza das dependências legadas

Auditoria de arquivos rastreados por git grep aprovada: sem imports MUI/Emotion nas áreas de código e experimentos verificadas. Seis dependências diretas removidas (Material, Material Next.js, X Charts, Emotion cache/react/styled). Bun 1.4.5 gerou package.json e bun.lock reais no [runner temporário](https://github.com/DNL-8/Carbon/actions/runs/46385390489): instalação congelada sem mudanças, typecheck aprovado e nenhuma entrada instalada @mui/ ou @emotion/ no lockfile. Motion mantém menção a peer opcional @emotion/is-prop-valid, sem instalação. Artefatos transferidos sem edição manual; workflow temporário retirado. Ajustado teste de sucesso do Strava para role=status, preservando a verificação de conexão e fluxos posteriores. Build, Playwright, inspeção visual e CI completa no SHA final ainda pendentes.

## Homologação visual da UI sem MUI

Adicionada suíte responsiva em 360/390/1280 px nos projetos Chromium desktop/mobile, foco por teclado, alvos de 44px, axe, ícones SVG locais, diálogo, Escape, retorno de foco, movimento reduzido e capturas. Diagnóstico de navegação/transferência local e diretivas CSP sem dados pessoais, incluído no artefato existente. Testes anteriores preservados. No SHA d1af6fd, typecheck da remoção comprovado no runner de geração; cinco workflows já aprovados na consulta (release/backend/security/load/arsenal), frontend/Android/Avatar em execução. Nova suíte ainda não executada; análise visual humana, hardware físico e métricas de produção pendentes. Nenhuma alteração em produção.

## Consolidação documental do frontend

Atualizados README, frontend/README, DESIGN e AGENTS para descrever a implementação sem MUI da branch de migração, com licenças de ícones, baseline CSS e limitações da homologação. Evidência confirmada de instalação congelada e typecheck: [runner Bun 46385390489](https://github.com/DNL-8/Carbon/actions/runs/46385390489). A suíte responsiva do SHA 0964d8a estava em execução na consulta; não considerar a documentação como aprovação de CI ou produção. Manter V3 desativado até os gates aplicáveis.

## Evidência de CI e bloqueio CSP — 30/11/2026

SHA [0964d8a](https://github.com/DNL-8/Carbon/commit/0964d8a3200b22371d423a58fd06d27da0e2f032): oito workflows aprovados; [Frontend CI 46386160244](https://github.com/DNL-8/Carbon/actions/runs/46386160244) com build compilado em 6,7 s, 42 testes aprovados, 8 pulados, nenhum falho. Backend 204 testes aprovados (2 warnings); k6 10/20 usuários p95 29,92/85,04 ms e 0% de erros. [Artefato de homologação](https://github.com/DNL-8/Carbon/actions/runs/46386160244/artifacts/15361230909): 120 arquivos, nove capturas de login/início/personalização do projeto desktop inspecionadas em 360/390/1280 px; sem overflow visível nessas capturas. Navegação 8 links, alvos 48/48/44 px, diálogos 336/366/440 px, zero requisições Iconify. Diagnóstico local desktop/mobile: 413933 bytes de recursos estáticos por projeto; DOMContentLoaded 79,4/92,1 ms, load 167,5/169,2 ms. Não extrapolar para produção.

**Bloqueio de segurança aberto:** os dois JSONs reportaram script-src e style-src-elem; o teste anterior incluía axe e não identificava origem. Não presumir que são falsos positivos nem enfraquecer CSP. Novo teste isolado sem axe registra estágio, diretiva, categoria do recurso bloqueado e localização sanitizada de chunk estático, testa login, abertura/fechamento de diálogo e salvamento com Sonner e exige ausência de violações da aplicação. Artefato disponível mesmo quando o teste falhar; nenhum nonce, código bloqueado ou dado pessoal será publicado. Revalidar no novo SHA; documentação consolidada; FastAPI/Python e banco preservados, sem Rust. Main/produção inalteradas.

## Correções da causa raiz das violações CSP

O SHA 0f8dd0b reprovou apenas os dois testes CSP isolados, com 42 outros testes aprovados e oito pulados. A [reprodução do bundle](https://github.com/DNL-8/Carbon/actions/runs/46390379949) confirmou três origens: injeção redundante de CSS por Sonner 2.0.8; tentativa de JIT por Function no Zod; estilo de scroll lock do react-style-singleton usado por Radix sem nonce. Corrigidos respectivamente por patch Bun versionado (CSS original continua importado no layout), configuração jitless centralizada nos 15 imports diretos da UI e setNonce do get-nonce antes dos efeitos passivos. [Runner de geração](https://github.com/DNL-8/Carbon/actions/runs/46390638545) validou instalação congelada e patch CJS/ESM. Nenhuma modificação em proxy.ts ou nas diretivas CSP; gate de zero violações permanece obrigatório. Workflow temporário retirado, build e testes do novo SHA pendentes. Inspecionadas também as 15 telas principais de cada projeto desktop/mobile no artefato do SHA 0964d8a. Não publicar até confirmação do gate, demais critérios e autorização.

## Fechamento da migração frontend — 30/11/2026

Candidato de código [a0eb665](https://github.com/DNL-8/Carbon/commit/a0eb66595853167b702a9eb0b25c01a2b7ff35fd): oito workflows aprovados, [Frontend CI](https://github.com/DNL-8/Carbon/actions/runs/46391081092) com 44 testes Playwright aprovados, 8 pulados na suíte padrão (cobertura experimental nos workflows próprios aprovados), zero falhas; build, lint, tipagem e auditoria de dependências aprovados. Os dois diagnósticos CSP sem axe têm violations: []; os dois diagnósticos com axe têm cspDirectives: []; confirmação por leitura do [artefato 15364730974](https://github.com/DNL-8/Carbon/actions/runs/46391081092/artifacts/15364730974). Sem alteração de diretivas CSP. Larguras 360/390/1280, alvos 48/48/44 px, diálogos 336/366/440 px, 8 links e zero requisições Iconify externas. Transferência estática local 469868 bytes por projeto (não representa rede ou hardware de produção). Migração de código frontend concluída e homologação automatizada aprovada nesse SHA. Este registro altera somente Markdown; o SHA documental posterior deve ter seus próprios checks confirmados antes de integrar. Permanecem pendentes homologação física e provedores reais, acabamento V3, integrações/calistenia do plano geral, autorização para main/produção. FastAPI, Python e PostgreSQL permanecem. V3 desativado por padrão. Não efetuar deploy.

## Backend — revisão de disponibilidade e conexões

Mantida API REST Python/FastAPI, sem mudança de contratos, schema ou infraestrutura. Oráculo adquire conexão de contexto somente após validação da pergunta e configuração do Gemini; devolve via context manager antes da chamada externa. Perguntas de data e configuração ausente não reservam conexão adicional de contexto (autenticação permanece obrigatória). Handler SQLAlchemyError sanitiza falhas de banco fora de get_db, incluindo autenticação, preservando formato statusCode/statusMessage, 503 e no-store. Testes sintéticos adicionados para ausência de aquisição, devolução antes do provedor e falha de banco sem dados privados nos logs/resposta. Validação do novo SHA pendente. Próximos: auditoria de contratos/integrações, calistenia e Blender conforme plano; não publicar nem migrar banco real.

## Backend validado e integração Strava — classificação de falhas

[Backend CI 46393362892](https://github.com/DNL-8/Carbon/actions/runs/46393362892), SHA e06aa8e: 206 testes aprovados, 2 warnings, Ruff, Alembic (bootstrap vazio, recusa de schema parcial e preservação de dados), auditoria sem vulnerabilidades conhecidas. A configuração Strava já usa a revogação recomendada em https://developers.strava.com/docs/authentication/#deauthorization (POST /oauth/revoke, Basic Auth e refresh token). Tratamento de erros de troca de token, atividades e revogação agora distingue 429, 503, 504 e 502 genérico, sem conteúdo privado ou retry automático; limite de duração da paginação retorna 504. Adicionados 12 casos de regressão sintéticos para os três caminhos, preservando cookie quando a revogação falha. Validação do novo SHA pendente; testes não substituem homologação com conta real. A necessidade de webhooks conforme documentação Strava deve ser avaliada antes da publicação: https://developers.strava.com/docs/getting-started/. Nenhuma alteração de schema, credencial ou produção.

## Base da calistenia F–S

Backend do SHA 77d6012 aprovado: [CI 46393992522](https://github.com/DNL-8/Carbon/actions/runs/46393992522), 218 testes, 2 warnings, Ruff e Alembic verdes, nenhuma vulnerabilidade conhecida detectada na auditoria. Catálogo novo separado dos treinos legados: 24 habilidades em sete ranks e cinco famílias (empurrar, puxar, pernas, core, equilíbrio), com IDs estáveis, alvos de repetição ou segundos e pré-requisitos acíclicos. Alvos são metas orientativas por série e ranks descrevem a organização RPG, não certificam capacidade física. Nenhuma recompensa, desbloqueio automático, migração ou alteração de contrato nesta fundação. Testes de integridade e validação adicionados; CI do incremento pendente. Próximo: persistência de tentativas com unidade e recorde, transações idempotentes, contratos OpenAPI, UI e missões/XP/Qi. Não confundir segundos com repetições nem usar rank como autorização para prática avançada. Homologação real de integrações e avaliação das APIs complementares ainda pendentes.

## Persistência de calistenia

[Backend CI 46394486077](https://github.com/DNL-8/Carbon/actions/runs/46394486077) confirmou 229 testes aprovados, 2 warnings e Ruff/Alembic verdes no SHA 6e36375. Nova revisão aditiva 0004_calisthenics_attempt, tabela isolada por usuário, tentativa UUID, unidade e valor; índice por usuário/habilidade/unidade/valor. Reenvio idêntico não duplica tentativa; UUID repetido com dados diferentes retorna 409. Recorde derivado do maior valor por habilidade e unidade, sem conceder XP, Qi ou moedas. Downgrade recusa apagar tentativas; teste bootstrap verifica a recusa e preservação. Testes PostgreSQL verificam isolamento e idempotência em banco descartável. Sem endpoints públicos ou UI nesta etapa; migração não aplicada em Neon real. Nova CI pendente. Próximo: contratos REST, tipos gerados, UI e recompensas com regras e testes idempotentes.

## API de calistenia

Persistência validada no SHA 3bd5c1a: [Backend CI](https://github.com/DNL-8/Carbon/actions/runs/46394832659), 234 testes aprovados, 2 warnings, Alembic e auditoria verdes. GET /api/calistenia retorna habilidades e recordes apenas da conta autenticada; POST /api/calistenia/tentativas usa require_write_user, valida UUID, unidade e valor, confirma a transação e preserva idempotência. Proxy Next restrito aos dois métodos/caminhos explícitos. Sem XP ou moedas nesta etapa. Novo contrato OpenAPI será regenerado pelo runner temporário real; a CI padrão pode detectar divergência até incorporar o arquivo gerado. Não publicar nem aplicar migração em produção. Testes HTTP sintéticos adicionados, validação pendente.

## Contrato OpenAPI gerado e validação de endpoints

[Backend CI 46395779990](https://github.com/DNL-8/Carbon/actions/runs/46395779990), SHA 549bd5d: 240 testes aprovados, 2 warnings, Alembic e Ruff verdes, auditoria sem vulnerabilidades conhecidas. [Runner de geração 46395779821](https://github.com/DNL-8/Carbon/actions/runs/46395779821) executou Bun congelado, geração OpenAPI e typecheck com sucesso; SHA256 do arquivo gerado: 2e79b9a79aaf9adfb813878fd0fd770e677bd72ce9c36d1a397c938b93a031b4. Frontend e Arsenal reprovados na comparação do contrato ainda não atualizado. Incorporado o blob gerado pelo runner sem edição manual e removido o workflow temporário; nova CI normal obrigatória. Próxima etapa: interface da calistenia e regras de recompensas idempotentes; produção e Neon real inalterados.

## Interface da calistenia

No SHA a26b656, [Frontend CI](https://github.com/DNL-8/Carbon/actions/runs/46396999896) confirmou 44 testes aprovados, 8 pulados, build e contrato gerado; Arsenal V3 também aprovado. Novo módulo lazy na aba Treinar, sem mudar os oito links de navegação; catálogo por rank, metas, pré-requisitos orientativos, recordes por unidade, formulário de tentativa e retry com mesmo UUID enquanto o componente permanece montado. Cache por dono e X-Murim-Owner. Sem XP/coins automáticos; metas não certificam aptidão física. Teste Playwright desktop/mobile com registro real sintético, isolamento, 360/390/1280 e axe, capturas. React Best Practices consultada; cinco skills externas não encontradas no ambiente. CI e inspeção visual do novo SHA pendentes; nenhuma alteração em produção.

[Frontend CI 46398449684](https://github.com/DNL-8/Carbon/actions/runs/46398449684), SHA 84983ed: 44 aprovados, 8 pulados, 2 falhos na nova suíte de calistenia exclusivamente na chamada login(b) após logout, net::ERR_ABORTED em google-login.ts:13, calisthenics.spec.ts:29. Antes dessa linha passaram as assertions de registro, meta, recorde e dados da primeira conta, overflow e axe nas três larguras. Corrigida a corrida entre redirecionamento de logout e navegação do helper: aguardar a tela de login, verificar 401 de /api/calistenia sem sessão e aguardar painel da segunda conta. Isolamento da segunda conta continua obrigatório; nova CI pendente. Não conceder recompensas até aprovação.

## Recompensas de calistenia — regras e transação

SHA 29cf30e: oito workflows aprovados; [Frontend CI 46399268778](https://github.com/DNL-8/Carbon/actions/runs/46399268778) confirmou 46 testes aprovados e 8 skips, incluindo os dois novos testes de calistenia desktop/mobile e isolamento de conta. Recompensa vitalícia por habilidade: F 10, E 15, D 20, C 25, B 30, A 35, S 40 XP; valores conservadores escolhidos para evitar farm por tentativas, sem moedas. Exige meta na unidade correta e cadeia de pré-requisitos atingida. Resgate explícito e transacional reutiliza fitness_quest_claim com período calisthenics:lifetime, bloqueia saldo do dono via FOR UPDATE e gera lançamento no extrato uma única vez; Qi continua derivado das regras existentes e pode não subir a cada resgate. Sem alteração de schema ou contrato nesta etapa; API e interface de resgate serão integradas após CI. Testes unitários e PostgreSQL adicionados; nova CI pendente. Não representa certificação física nem recompensa de volume clínico. Nenhuma mudança em produção.

## API de recompensas de calistenia

[Backend CI 46401118851](https://github.com/DNL-8/Carbon/actions/runs/46401118851), SHA a7c1457: 242 testes aprovados, 2 warnings, Alembic/Ruff verdes e auditoria sem vulnerabilidades conhecidas. GET /api/calistenia/recompensas retorna estados de missão por habilidade; POST no mesmo caminho resgata XP vitalício em transação, com autenticação, autorização de escrita, origem e escopo de conta. O corpo aceita somente skillId; resposta informa earnedXp (0 em replay). Contrato de tentativas anterior preservado. Proxy permite explicitamente apenas GET e POST. Novos testes de rotas; workflow temporário somente leitura gera contrato OpenAPI real. A CI padrão pode apontar divergência até incorporar o contrato. UI de resgate e homologação pendentes; sem alterações de produção.

## Interface de resgate de calistenia

[Runner OpenAPI 46402150304](https://github.com/DNL-8/Carbon/actions/runs/46402150304) aprovou geração e typecheck no SHA 4221d90; SHA256 f4258b9ad717c2e49fa2ed8c51d30ddd3ae5683741f4536b92a0430840220945. Contrato incorporado sem edição manual, workflow temporário removido. Na aba Treinar, os estados de resgate vêm do servidor via GET autenticado; POST com X-Murim-Owner; invalidação do cache de XP, extrato, painel e Arsenal; sem recompensa otimista. Playwright estendido para meta sem pré-requisito, resgate único, replay sem XP extra e isolamento entre contas. Novo SHA precisa validar lint, contrato, build, E2E e demais workflows. O backend do SHA 4221d90 ainda estava em execução na consulta inicial; não presumir aprovação dos endpoints. Nenhuma migração ou publicação em produção.

## Calistenia aprovada e início da auditoria artística V3

SHA e95c2d5: oito workflows concluídos com sucesso; [Frontend CI 46402430785](https://github.com/DNL-8/Carbon/actions/runs/46402430785) 46 aprovados, 8 skips; [Backend CI 46402430887](https://github.com/DNL-8/Carbon/actions/runs/46402430887) 248 aprovados, 2 warnings. Resgate de XP, pré-requisito, replay e isolamento validados em ambiente sintético. [Avatar CI 46402430829](https://github.com/DNL-8/Carbon/actions/runs/46402430829) fornece baseline técnico e visual. Inspecionadas seis capturas desktop (frente/perfil misto e rosto dos dois personagens) e oito GLBs runtime com hashes/tamanhos e contagem de triângulos conferidos. Auditoria inicial documentada no checklist Blender; próxima etapa corrigir rosto e encaixes de roupa, depois rig/animacões, materiais e famílias modulares. Blender Cloud indisponível na tentativa anterior (Session terminated); usar runner Blender existente. Nenhum modelo novo nesta revisão, nem aprovação artística/física ou alteração de produção.

## Remodelagem facial V3 — incremento A

Gerador bpy anatomy.py refinado para reduzir volumes faciais bulbosos e adaptar olhos, sobrancelhas, boca e barba à geometria real. Preservados nomes dos meshes/morphs, estilos, esqueleto, sockets e limites. Render 3/4 adicional. Fonte procedural candidata; sem novos GLBs locais (Blender ausente do container; Cloud indisponível). CI Blender e comparação visual pendentes; nenhuma ativação V3 ou alteração de produção.

## Correção de execução Blender

SHA 0636360: sete workflows aprovados; [Avatar CI 46405122539](https://github.com/DNL-8/Carbon/actions/runs/46405122539) falhou no Caçador por referência de grupo temporário FacialBlend após modifier_apply; Murim cancelado. Resolver novamente o grupo pelo nome e remover somente se existir. Manter assertion de ausência, sem afrouxar gates. Revalidação pendente. Nenhuma mudança em produção.

## Avatar V3 — vestimentas B

SHA dd63e90: 8/8 workflows aprovados, Blender gerou os dois personagens, LOD e integração. Comparação visual das capturas reais confirma redução de volumes exagerados faciais, mas ainda há pele visível no encontro gola/ombros e barba segmentada. Candidato B: geometria do torso superior e mangas ampliada, gola com acabamento e lapelas segmentadas para acompanhar o contorno da veste. Sem alteração de pesos, IDs, economia, API ou produção. Validar render, poses, clipping e limites antes de aprovar. Cabelo e barba continuam pendentes. CI nova pendente.

## Avatar V3 — candidato C cabelo e barba

Refinamento procedural: mechas penteadas em paralelo, camada de nuca, menor contraste, laterais/franjas menos volumosas, barba fina em sete módulos preservados. Mantidos estilos e contratos. Requer CI do candidato e comparação visual; não afirmar qualidade final ou encaixe físico antes dos testes. Sem mudanças de produção.

## Avatar V3 — PBR D

SHA 9bb0afb: oito workflows aprovados. Reaproveitada biblioteca de mapas PBR runtime, aprimorando padrões e classificação de material por superfície, sem duplicar mapas nos GLBs. Mantidos 128x128, cache de seis tipos e fatores autorais; 1.179.648 bytes base, sem mipmaps/overhead. Testes de classificação, metalness, roughness e memória adicionados. UVs ainda fallback planar, baking e revisão artística/física pendentes. Sem alteração de produção. CI do novo incremento pendente.
