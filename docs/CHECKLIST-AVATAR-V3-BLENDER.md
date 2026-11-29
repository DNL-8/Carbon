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
