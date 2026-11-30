# Murim — Next.js

Next.js, React, TypeScript e TanStack Query. Na branch `feature/shadcn-migration`, a UI usa componentes compartilhados no padrão shadcn/ui, Tailwind CSS 4, Radix, Recharts, Motion, Sonner e nove SVGs locais via Iconify. MUI, MUI X Charts e Emotion foram retirados das dependências diretas e do código ativo; o peer opcional `@emotion/is-prop-valid` de Motion não está instalado. Typecheck e instalação congelada aprovados no runner de geração do lockfile; build, lint, Playwright e CSP aprovados no SHA a0eb665 (44 aprovados, 8 pulados na suíte padrão; workflows V3 próprios aprovados). Execute bun install --frozen-lockfile em frontend/ e configure .env.local com MURIM_FASTAPI_ORIGIN. O proxy Next.js encaminha autenticação e API ao FastAPI. O único login é Google.

Comandos: bun run dev --port 38200; bun run generate:api; bun run typecheck; bun run build; bun run test.

Playwright inicia a stack isolada, usando PostgreSQL descartável e provedores Google, Gemini e Strava simulados. Valida desktop, mobile, acessibilidade, sessões, treinos, arsenal e saúde. Não use credenciais reais. A suíte `tests/ui-migration.spec.ts` cobre 360/390/1280 px, foco, alvos de toque, axe, movimento reduzido, ícones locais e diagnóstico de recursos/CSP. Artefato `murim-web-homologacao`; capturas das 15 telas principais inspecionadas nos dois projetos e login/início/personalização em três larguras; relatórios CSP sem violações nos fluxos testados, hardware físico pendente. [Licenças dos ícones](../docs/ICON-LICENSES.md).


## Lint React

Execute `bun run lint` em `frontend/`. O comando usa Biome 2.2.6 via bunx, sem instalação global; o primeiro uso requer acesso ao registro npm. As regras selecionadas verificam hooks, dependências dos efeitos e chaves de listas JSX. Não aplica formatação automática. A versão do CLI é fixada no comando, mas sua instalação externa não integra o bun.lock da aplicação.

## Arsenal V2

O componente `components/arsenal.tsx` apresenta o catálogo legado V2 de 104 peças, filtros, ordenação, paginação local de 24 itens, conjuntos, compra e resgate. TanStack Query consulta e invalida os dados da API; Zod valida a resposta em `lib/rpg-api.ts`. O cliente usa `acquisition` para distinguir recompensa, compra e item inicial; a autorização é do FastAPI.

A prévia usa o catálogo compartilhado em `../src/utils/equipmentCatalog.ts` e não persiste alterações. `lib/equipment-art.ts` contém 33 famílias SVG e encaixes; `components/equipment-art.tsx`, `avatar-equipment-layer.tsx` e `warrior-avatar.tsx` renderizam miniaturas e mascote. Preservar teclado, foco, contraste, pausa e movimento reduzido.

Testes em `tests/flow.spec.ts` cobrem navegação, comparação, resgate e equipar, restauração de prévia, golpe e pausa. Consulte [design](../DESIGN.md), [regras](../docs/plano-arsenal.md) e [CI](../docs/ci.md).

## Avatar V2 (GLB)

O componente `components/avatar-glb-preview.tsx` carrega os modelos de `public/assets/avatar-v2/` sob demanda, com Three.js 0.186.0, React Three Fiber 9.8.2, GLTFLoader e SkeletonUtils. O Arsenal abre a prévia na engrenagem; `components/murim.tsx` e `components/training.tsx` oferecem a opção compacta. A prévia anterior (`warrior-avatar.tsx`) e seu fallback SVG continuam disponíveis. Modo compacto econômico, qualidade selecionável na prévia completa, sete animações, aparência e encaixes modulares. Não há mudança na API ou no inventário. Não executar `experiments/avatar-v2/prepare.mjs` na main já integrada; é um preparador exclusivo do laboratório. Consulte [guia técnico](../docs/avatar-3d.md) e [homologação](../docs/HOMOLOGACAO-AVATAR-V2.md). Deploy automático configurado como desativado; não publicar sem autorização.

## Avatar/Arsenal V3 — integrado à main

Em 28/11/2026, a main recebeu o commit `0bbab99` por fast-forward. V2 permanece disponível; V3 é experimental e `ENABLE_ARSENAL_V3=false` por padrão. A integração não constitui deploy nem ativação em produção.

V3 oferece 250 peças principais (elmo, peitoral, calça, botas e arma) e 26 capas cosméticas, com 104 IDs legados preservados, equipamento cruzado Murim/Caçador, rig de 21 ossos, morphs, animações procedurais e PBR. LOD real com limites totais Ultra 350 mil, Alto 200 mil (padrão), Médio 100 mil e Econômico 50 mil triângulos, incluindo acessórios e efeitos. Seleção manual e redução automática conservadora; carregamento sob demanda.

Evidências no SHA `bae4f71`: [CI Avatar](https://github.com/DNL-8/Carbon/actions/runs/46199924106) (21 testes e dois previews) e [CI aplicação](https://github.com/DNL-8/Carbon/actions/runs/46199924202) (201 Python, 36 Playwright, Android e Alembic). A CI da main após integração não foi confirmada nesta revisão documental. Restam hardware físico, aprovação artística, clipping em movimento, empacotamento de deploy, backup e migrações autorizadas. Não usar FPS de software como medida de GPU física.

O painel `components/arsenal-v3.tsx` depende da API V3 habilitada; `components/avatar-v3-preview.tsx` carrega os GLBs gerados e comprimidos pela CI. Os oito GLBs não estão versionados como binários; o build de publicação precisa incluir o pacote runtime validado. Consulte [homologação V3](experiments/avatar-v3/ARSENAL-V3.md).

> **Diretriz vigente (29/11/2026):** Avatar/Arsenal V3: 250 equipamentos principais (50 por slot: elmo, peitoral, calça, botas e arma) + 26 capas cosméticas = 276 itens. Os 104 IDs legados são compatibilidade de dados, não limite de catálogo nem obrigação de preservar geometria. Remodelar ou substituir protótipos dos dois personagens e equipamentos em Blender, sem Meshy; manter identidade artística, IDs, propriedade, economia, progresso, contratos, fallback e compatibilidade cruzada. Rig/sockets/LOD devem ser validados antes de ativar V3.

### Compatibilidade CSP

Manter `sonner/dist/styles.css` importado no layout e patch Bun versionado `patches/sonner@2.0.8.patch` enquanto a biblioteca injetar CSS inline. Usar `lib/zod.ts` para schemas da UI (jitless), e `get-nonce` para Radix antes dos efeitos de inserção de estilos. Ao atualizar essas dependências, revisar o patch e executar o gate CSP sem axe, sem relaxar a política. Evidências: [CI 46391081092](https://github.com/DNL-8/Carbon/actions/runs/46391081092).
