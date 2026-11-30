# Laboratório AccuRIG — runtime separado

30/11/2026. Caçador V7 e Murim V12: oito GLBs locais, quatro perfis por estilo, 103 joints, 11 sockets e três morphs. Murim V12: Econômico 4.649.184 bytes, Médio 13.923.572, Alto 15.286.272, Ultra 16.801.144. Todos abaixo de 20 MB; glTF Transform validate exit 0, com advertências de Meshopt não integralmente suportado, nós vazios e skinned mesh não raiz. Tangentes incluídas no Murim.

## Evidências locais
No laboratório Three.js 0.186.0 com GLTFLoader/MeshoptDecoder, SkeletonUtils e AnimationMixer, 8/8 modelos passaram no ensaio estrutural; 24/24 clipes tiveram movimento dos ossos e dos vértices amostrados, 11 sockets por modelo, zero vértices sem pesos, altura ~1,85 m. Em Edge/Playwright com WebGL 2 e SwiftShader, 8/8 renderizaram repouso e meio do ataque, texturas reais de 1024/2048, zero erros de WebGL e console na repetição (favicon corrigido). Quatro capturas Alto salvas; inspeção artística pendente. Relatórios locais em accurig_v3/three_runtime_lab/three-runtime-validation.json e browser-smoke-report.json. Não são testes de GPU física nem validação de equipamentos.

## Interface local experimental
Branch feature/avatar-accurig-runtime. Em frontend, execute bun install --frozen-lockfile e bun run dev. Abra http://127.0.0.1:38200/lab/accurig se usar --port 38200 (ou a porta do terminal). A rota só renderiza em NODE_ENV=development; produção retorna 404. Selecione estilo, qualidade e o GLB correspondente no disco. Caçador em runtime_v7_validated e Murim em runtime_v12_validated; somente os arquivos *-accurig-v7.glb ou *-accurig-v12.glb, não intermediários. Não enviar arquivos ao servidor, não adicionar binários ao Git sem verificar direitos.

Carregador dedicado com limite de tamanho, GLB autocontido, contrato 103/11, morphs, clips, pesos, perfil de triângulos e descarte de recursos. Reutiliza Button/NativeSelect e Canvas, AnimationMixer, respeito a movimento reduzido, câmera e marcador de socket. Não injeta geometria de arsenal: a malha fundida não tem os módulos de cabelo/vestes do rig procedural e o encaixe de armas ainda não foi aprovado. O marcador não representa equipamento real. Testes sintéticos do contrato acrescentados; CI e teste desta nova página com arquivos locais ainda pendentes.

## Gates
Preservar pacote procedural de 21 ossos, fallback V2, CSP, regras econômicas, APIs, banco e flags. Validar página com os oito arquivos, movimento/expressões, encaixes modulares, clipping e orçamento total com aura/equipamentos; testar PC e celular físicos, licenças e política de publicação. Nenhum deploy ou merge autorizado nesta etapa. 

## Homologação local da página Next.js — 30/11/2026

- Primeira CI [46502158531](https://github.com/DNL-8/Carbon/actions/runs/46502158531) interrompida por Biome (dependências redundantes de useEffect na invalidação de cena). Correção no SHA [31f44b6](https://github.com/DNL-8/Carbon/commit/31f44b605d54c5b8c57b15e32bac9f3900fdb022): invalidação por reconciliação R3F e chave do marcador por socket; nenhuma regra desativada.
- Checkout isolado desse SHA no laboratório Windows: Bun 1.4.5, instalação congelada, lint (82 arquivos), typecheck e build de produção Next.js 16.4.6 aprovados. Servidor de produção local retornou HTTP 404 em /lab/accurig; ambos os servidores de ensaio foram encerrados.
- Edge/Playwright em desenvolvimento, viewport 390×844, canvas 388×360: os oito arquivos finais carregados pelo seletor local, cada qual com triângulos esperados, 103 ossos e 11 sockets. Exercitados rotação e retorno de câmera, respiração, ataque, seleção de marcador de arma e remoção/recarregamento. Todos sem overflow horizontal, erros de console, erros WebGL, requisições externas ou upload observado. Movimento reduzido desabilitou o botão Ataque; GLB de cabeçalho inválido recusado. Teste de renderização não comprova encaixe artístico nem deslocamento preciso do marcador; o ensaio anterior de AnimationMixer mede o movimento dos sockets. Capturas Alto dos dois estilos e relatório carbon-next-smoke-report.json armazenados no laboratório local. GPU física, revisão de capturas, equipamento modular e CI do SHA final continuam pendentes.

Nenhum asset privado, credencial ou binário entrou no Git. Main, runtime de 21 ossos, flags e produção preservados.
