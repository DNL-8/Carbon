# Avatar/Arsenal V3 — plano artístico Blender

> **Diretriz vigente (29/11/2026):** Avatar/Arsenal V3: 250 equipamentos principais (50 por slot: elmo, peitoral, calça, botas e arma) + 26 capas cosméticas = 276 itens. Os 104 IDs legados são compatibilidade de dados, não limite de catálogo nem obrigação de preservar geometria. Remodelar ou substituir protótipos dos dois personagens e equipamentos em Blender, sem Meshy; manter identidade artística, IDs, propriedade, economia, progresso, contratos, fallback e compatibilidade cruzada. Rig/sockets/LOD devem ser validados antes de ativar V3.

## Escopo e critérios

- Murim: Log-in Murim como referência temática, vestes marciais vinho/bronze e Qi dourado. Caçador: mercenário medieval europeu, pele marrom média quente, cabelo curto, barba aparada, couro/aço e Mana azul. Modelos e ornamentos originais.
- Catálogo: 50 itens em cada um dos cinco slots (23 Murim, 23 Caçador, 4 universais); 26 capas extras. Sete raridades, 30 conjuntos e 60 famílias visuais planejadas. Variantes modulares são válidas; não exigir 276 esculturas independentes.
- Blender, bpy, Geometry Nodes, Sculpt, retopologia, Rigify, Cloth, Texture Paint/PBR. Mixamo opcional conforme licença; Blender Cloud apenas em sessão autorizada. Sem Meshy.
- Ultra 350 mil triângulos totais (200 mil corpo, até 150 mil detalhes), Alto 200 mil padrão, Médio 100 mil, Econômico 50 mil. GLB, Meshoptimizer, glTF Transform, KTX2 quando adequado, glTF Validator, Three.js/R3F.

## Checklist vigente

- [ ] Auditar fontes Blender, assets, rig, sockets, morphs e direção artística.
- [ ] Refinar ou substituir anatomia, rosto, cabelo e vestes dos dois personagens.
- [ ] Refinar famílias modulares e variantes dos 276 itens; mapear cada ID e validar encaixes cruzados.
- [ ] Validar rig, pesos, animações, expressões, mãos/armas, clipping e capas em movimento.
- [ ] Exportar GLBs e LODs, materiais e texturas; validar orçamento, carregamento e descarte.
- [ ] Revisar capturas e aprovar arte; testar PC e celular físicos.
- [ ] Confirmar propriedade, inventário, economia, progresso, fallback e migração reversível.
- [ ] CI final, pacote runtime, backup/rollback e autorização antes de ativar V3.

Os protótipos e testes anteriores são evidências, não arte final aprovada. Veja [plano Arsenal V3](../frontend/experiments/avatar-v3/ARSENAL-V3.md) e [histórico de tentativas](CHECKLIST-AVATAR-V3-MESHY.md).

## Baseline auditado — 30/11/2026

[Avatar CI 46402430829](https://github.com/DNL-8/Carbon/actions/runs/46402430829), HEAD e95c2d5; artefato web integration 15371931265 (32 capturas disponíveis, seis desktop inspecionadas) e runtime 15371122175 (oito GLBs). O manifest declara a revisão de checkout de merge c848c9689082ddcfb68ab59dac7b95840c376e45, distinta do HEAD de branch. Conferidos localmente todos os SHA256 e tamanhos contra manifest e índices TRIANGLES dos GLBs. Unidades: bytes, triângulos totais das malhas exportadas, não FPS nem orçamento de cena com todos os equipamentos externos.

| Perfil | Murim (triângulos / bytes) | Caçador (triângulos / bytes) |
| --- | ---: | ---: |
| Ultra | 279924 / 2844424 | 286528 / 2908600 |
| Alto | 178928 / 2040092 | 178836 / 2053392 |
| Médio | 80810 / 1190864 | 80882 / 1185824 |
| Econômico | 35906 / 753704 | 35852 / 755620 |

Todos sob os limites previstos. Ultra: 139/145 meshes e skins respectivamente, cada conjunto de joints referencia os mesmos 21 nós de esqueleto no respectivo GLB. EXT_meshopt_compression e KHR_mesh_quantization presentes. Nenhuma imagem de textura embutida ou clipe glTF de animação; isso não nega animação procedural no visualizador. Materiais 19/20. Não presumir draw calls iguais à quantidade de skins; medir no runtime. Rosto ainda estilizado com volumes exagerados (bochechas, nariz, mandíbula, sobrancelhas, barba); roupa com artefatos aparentes junto à gola e ombros; espada e capa precisam revisão de posicionamento/contato em movimento. Capturas mistas não representam integralmente os estilos base. Sem certificação visual ou física.

Ordem de trabalho: (1) refinar volumes do rosto fundido e detalhes palpebrais/barba, preservando nomes e morphs; (2) ajustar folga/encaixe gola, mangas, capas e armas; (3) validar rig e deformações com poses e clips próprios, perfil de draw calls; (4) enriquecer materiais e famílias modulares preservando IDs e budgets; (5) comparar capturas antes/depois e testes em PC/celular físico. Aumentar polígonos não é a prioridade. Checklist geral de auditoria permanece aberto até revisão de fontes, sockets, pesos e poses. Sem edição de modelos nesta revisão documental.

## Incremento facial A — candidato Blender

Refinamento da máscara facial fundida, bochechas, mandíbula, nariz e orelhas; suavização localizada antes da escultura orbital. Olhos ajustados à profundidade real da órbita; sobrancelhas, lábios e sete módulos da barba do Caçador seguem a superfície decimada via raycast. Nomes, três morphs, direção artística, esqueleto, equipamentos e limites LOD mantidos. Captura adicional de rosto em três quartos. Sem texturas novas ou retopologia manual. CI Blender e comparação visual pendentes; não considerar aprovação artística comprovada. Blender Cloud indisponível na tentativa anterior; execução via CI.

## Correção de execução facial A

[Avatar CI 46405122539](https://github.com/DNL-8/Carbon/actions/runs/46405122539), SHA 0636360: geração do Caçador falhou em anatomy.py:139, `RuntimeError: Error: DeformGroup 'FacialBlend' not in object 'cacador_anatomy_sculpt'`, imediatamente após aplicação do modificador de suavização. Murim cancelado pelo fail-fast; integração não executada. A referência RNA do grupo não deve ser reutilizada após aplicar modificador: resolver pelo nome no objeto atualizado, remover apenas se presente e confirmar ausência. Critérios de validação, rig, anatomia e limites preservados. Novos GLBs/renderizações e CI pendentes.

## Validação facial A e candidato de vestimentas B

[Avatar CI 46406173864](https://github.com/DNL-8/Carbon/actions/runs/46406173864), SHA dd63e90: ambos os estilos e integração aprovados; os oito workflows concluíram com sucesso. Comparação direta das capturas desktop murim-rosto.png e cacador-rosto.png do artefato 15373990376 com baseline 15371931265: bochechas, mandíbula e nariz menos bulbosos; olhos e barba ainda estilizados, gola apresenta pele aparente. Não equivale à aprovação artística final. Incremento B amplia transição do tórax ao pescoço, acrescenta gola alta com acabamento, prolonga mangas e segmenta lapelas Murim para acompanhar melhor o volume do tecido. Mantém pesos anatômicos existentes, sem mascarar/remover malha corporal. Ajuste geométrico experimental: confirmar em render e poses, orçamento e compatibilidade de elmos/capas. Sem simulação de tecido, sem novo rig ou alteração de catálogo; cabelo/barba refinados novamente em etapa separada. CI pendente.

## Candidato C — cabelo e barba

Mechas paralelas contínuas penteadas para trás, sulcos longitudinais discretos, camada de nuca, contraste reduzido entre materiais, laterais/franjas mais próximas da cabeça. Murim preserva cabelo longo e amarração; Caçador cabelo curto e sete módulos de barba, com relevo reduzido e maior continuidade visual. Nomes anteriores, morphs e pesos preservados. Geometria procedural original; sem texturas ou simulação de fios. Conferir render, encaixe de elmos, colisões de cabelo longo com gola/capa, degenerações, rig, LOD e orçamento. Candidato depende da aprovação da CI de vestimentas B e de sua própria CI. Sem ativação V3.

## PBR D — refinamento dos mapas runtime existentes

[Avatar CI 46409257483](https://github.com/DNL-8/Carbon/actions/runs/46409257483), SHA 9bb0afb: 8/8 workflows aprovados incluindo os dois personagens. A auditoria de código encontrou a biblioteca existente avatar-v3-materials.ts; reaproveitada sem duplicar texturas nos GLBs. Mapas periódicos determinísticos 128x128 de cor, normal e roughness: poros mais discretos, mechas direcionais, trama fina do tecido, grão de couro, metal escovado/pátina. Classificação prioriza material autoral (metal de fecho/bota não é couro), preserva olhos, lábios e pálpebras. Mantém fatores de cor, metalness e roughness, seis famílias, limite de 1.179.648 bytes de texels base (não inclui mipmaps/overhead GPU), zero dependência ou polígonos adicionais. Testes adicionais de classificação e preservação de parâmetros. UV ainda fallback planar; não equivale a UV manual, baking ou textura artística final. CI e comparação visual do incremento pendentes; não ativar V3.
