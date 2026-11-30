# Avatar V3 — histórico de tentativas de geração (arquivado como plano)

> **Diretriz vigente (29/11/2026):** Avatar/Arsenal V3: 250 equipamentos principais (50 por slot: elmo, peitoral, calça, botas e arma) + 26 capas cosméticas = 276 itens. Os 104 IDs legados são compatibilidade de dados, não limite de catálogo nem obrigação de preservar geometria. Remodelar ou substituir protótipos dos dois personagens e equipamentos em Blender, sem Meshy; manter identidade artística, IDs, propriedade, economia, progresso, contratos, fallback e compatibilidade cruzada. Rig/sockets/LOD devem ser validados antes de ativar V3.

**Histórico, não instrução de execução:** a missão anterior com Meshy e alternativas de geração não é o plano vigente. Não iniciar novas tarefas Meshy, consumir créditos, comprar plano ou depender de exportação desse serviço. Consulte [Avatar V3 — plano Blender](CHECKLIST-AVATAR-V3-BLENDER.md). Os registros abaixo são mantidos como evidência de trabalho anterior.

Atualização: 30/11/2026. Base auditada: [036fcacf](https://github.com/DNL-8/Carbon/commit/036fcacf7346c0c30e174cffa002d5d60d27a08b). Este checklist acompanha a nova missão, não substitui a homologação anterior em `frontend/experiments/avatar-v3/ARSENAL-V3.md`.

## Evidências da auditoria inicial

- AGENTS.md e documentação V3 consultados. O AGENTS.md ainda descreve 104 itens legados; o catálogo V3 efetivamente contém 250 equipamentos + 26 cosméticos, 276 IDs únicos, 104 IDs legados, cinco slots, sete raridades, 30 conjuntos e 60 famílias.
- `rig.py` define e valida 21 ossos RIG_*, até quatro influências normalizadas, incluindo dois ossos de capa. Preservar nomes, hierarquia, repouso, sockets, morphs e animações; não substituir pelo rig automático Meshy.
- `avatar-v3-quality.ts` define 350/200/100/50 mil triângulos para o conjunto completo; `lod.py` reserva margem para acessórios/energia. V2 GLBs permanecem versionados. V3 é gerado na CI e a documentação indica flag desligada por padrão.
- [CI Avatar V3 46265123720](https://github.com/DNL-8/Carbon/actions/runs/46265123720) aprovada na base auditada: jobs anatomy (murim), anatomy (cacador), integration e changes/detect. Artefatos runtime de ambos os estilos e web-runtime disponíveis na consulta. [CI Frontend](https://github.com/DNL-8/Carbon/actions/runs/46265123725), [CI Arsenal](https://github.com/DNL-8/Carbon/actions/runs/46265123643), [CI Backend](https://github.com/DNL-8/Carbon/actions/runs/46265123639) também aprovadas nessa base; isso não testa nenhum novo modelo Meshy.
- Direção artística existente: Murim marcial com roupa escura em camadas, lapelas cruzadas, vinho/bronze, cabelo comprido amarrado, Qi dourado; Caçador mercenário medieval europeu, pele marrom média quente, mandíbula quadrada, cabelo curto para trás, barba aparada, gambeson azul-marinho, couro e aço envelhecidos, Mana azul. Criar arte original, não copiar personagens de terceiros.
- Auditoria visual e binária ainda não realizada nesta missão; não afirmar ausência de clipping, qualidade de skin ou FPS físico. Artefatos da CI não equivalem a deploy.
- Ambiente atual: Blender e Meshy CLI ausentes do PATH; tentativa temporária de Meshy CLI 0.8.5 via npx falhou com EAI_AGAIN (DNS do npm). Usar pipeline Blender/CI já existente para refinamento quando houver insumos; nenhuma nova execução iniciada.

## Créditos

Saldo consultado pelo conector Meshy: 100 créditos; seis modelos existentes listados, nenhum identificado como Murim/Caçador. Geração iniciada após autorização explícita da opção 2. Geometria T2.5/T2: 5 créditos; 7.1/7: 20; texturas 2K listadas: 10. Recomendação: Image-to-3D T2.5 + N1 (base color) para personagem rigável; T2 + N1 para famílias, com PBR refinado offline. Alternativa 7.1 + 7 para fonte detalhada PBR, exige retopologia. Escolha autorizada: Meshy 7.1 geometria standard + Meshy 7 PBR 2K, 60 créditos previstos para dois personagens; custo de etapas CLI não consultado. Sem compras, assinaturas, retentativas pagas ou extrapolação do saldo. Referências artísticas devem respeitar aparência existente.

## Checklist da nova missão

- [ ] 01. Auditar modelos existentes — inventário, código, documentação e CI consultados; inspeção GLB/capturas pendente.
- [x] 02. Consultar saldo e custos de geração disponíveis no Meshy — 100 créditos e tabela consultados.
- [ ] 03. Criar referências artísticas dos personagens existentes — direção recuperada; imagens ainda não geradas/aprovadas.
- [x] 04. Gerar Murim com Meshy — geometria e texturização concluídas (SUCCEEDED, 100%); exportação GLB não disponibilizada pelo conector.
- [x] 05. Gerar Caçador com Meshy — geometria e texturização PBR SUCCEEDED, 100%; exportação GLB não disponibilizada pelo conector.
- [ ] 06. Validar/refinar modelos no Blender.
- [ ] 07. Adaptar ao rig original de 21 ossos e preservar morphs.
- [ ] 08. Gerar equipamentos modulares por famílias; preservar todos os IDs, sem gerar 250 modelos individualmente.
- [ ] 09. Validar encaixes, clipping e deformações nos dois estilos.
- [ ] 10. Otimizar materiais/texturas PBR.
- [ ] 11. Validar os quatro LODs com acessórios e aura dentro dos tetos totais.
- [ ] 12. Exportar/comprimir GLBs e validar manifesto e limites.
- [ ] 13. Integrar ao Carbon reaproveitando runtime, flag e fallback V2.
- [ ] 14. Executar CI dos novos modelos e Playwright.
- [ ] 15. Corrigir falhas e documentar resultados finais, incluindo inspeção artística e hardware físico quando disponível.

Não alterar regras econômicas, inventários, rotas, autenticação, páginas não relacionadas, deploy, banco ou flag de produção. Não marcar etapas como concluídas sem evidência específica dos novos assets.

## Execução Meshy — opção 2 autorizada

- Geração direta por texto baseada na direção artística documentada, em vez de gastar 18 créditos em referências intermediárias. Esculturas-fonte em pose A sem arma, elmo ou capa, preservando identidade e modularidade. Etapa de referências independentes permanece aberta.
- Murim: preview Meshy 7.1 standard sem remesh, tarefa `01a227a3-d690-740c-be3a-d4eed6acf6ee`; preview concluído com status SUCCEEDED e 100%. Texturização Meshy 7 PBR 2K iniciada: tarefa `01a227a4-f1e3-77ca-b0e1-a21c64d2efce`, em 99% na última consulta. Saldo confirmado: 70 créditos.
- Caçador: primeira tentativa recusada por limite de fila, sem criação ou cobrança confirmada. Não reenviar enquanto tarefa ativa. Texturização Murim em execução; Caçador aguarda vaga.
- Nenhum novo GLB integrado ou validado no Blender. Não publicar URLs temporárias assinadas ou substituir ativos existentes.

- Contrato de integração confirmado em `package_assets.py` e `avatar-v3-visual.ts`: GLB comprimido Meshopt, <=20 MB, 21 joints, pesos por primitiva, Blink/Focus/Smile, nomes modulares de malha e orçamento por LOD. Acesso direto ao preview via DNS falhou; não há inspeção visual independente nem importação Blender.

## Continuação — Murim texturizado e Caçador iniciado

- Murim PBR: tarefa `01a227a4-f1e3-77ca-b0e1-a21c64d2efce` confirmou SUCCEEDED, 100%, textured=true, Meshy 7. O conector não retornou formatos de download para esta tarefa em get_task ou list_tasks; não há GLB disponível por esse caminho nesta consulta. Prévia não inspecionada independentemente.
- Caçador: preview Meshy 7.1 standard, sem remesh, criado com sucesso na tarefa `01a227a8-425b-716c-950c-e0b12aadfbaa`. Texturização PBR depende da conclusão.
- Saldo confirmado: 50 créditos (50 consumidos desde os 100 iniciais). Sem compras, sem alteração de assets ou produção.

- Caçador geometria `01a227a8-425b-716c-950c-e0b12aadfbaa` concluída (100%, SUCCEEDED). Meshy 7 PBR 2K criado em `01a227a8-e401-75cb-936d-8736a3db0f3f`. Saldo real confirmado: 40 créditos, 60 consumidos. Não iniciar novas gerações até resolver acesso aos GLBs.

- Última consulta Caçador PBR: IN_PROGRESS, 99%. Formatos retornados: nenhum. Sem validação Blender ou integração nesta etapa.

## Geração dos dois personagens concluída — 29/11/2026

- Murim: geometria `01a227a3-d690-740c-be3a-d4eed6acf6ee`; PBR `01a227a4-f1e3-77ca-b0e1-a21c64d2efce`, SUCCEEDED, 100%, textured=true.
- Caçador: geometria `01a227a8-425b-716c-950c-e0b12aadfbaa`; PBR `01a227a8-e401-75cb-936d-8736a3db0f3f`, SUCCEEDED, 100%, textured=true. Preservar identidade de personagem negro, pele marrom média quente, cabelo preto curto e barba aparada, conforme direção artística e solicitação do proprietário. Tom efetivo ainda não inspecionado visualmente.
- Saldo confirmado: 40 créditos; total consumido: 60. Sem novas compras ou gerações extras.
- Bloqueio: get_task e list_tasks não informaram formatos de download para os dois resultados. Não há GLBs exportáveis confirmados por esse conector; não confundir preview .meshy com GLB. Obter os dois arquivos GLB pelo Meshy, se a exportação estiver disponível, e validar antes de integração. Não gastar os 40 créditos restantes para contornar esse bloqueio.
- Nenhum modelo foi importado no Blender, rigado ou integrado; a CI da versão existente não certifica estes modelos. Etapas 06–15 seguem abertas. Checklist: 3/15 concluídas (02, 04, 05).

## Alternativa autorizada: Hunyuan3D — 29/11/2026

O proprietário informou que o Meshy solicita pagamento para exportar os modelos e autorizou usar Hunyuan3D. Não comprar assinatura nem gastar os 40 créditos Meshy reservados. Os dois modelos Meshy foram gerados, mas não exportados ou integrados; as etapas 04/05 registram exclusivamente esse resultado histórico, não a conclusão dos novos candidatos Hunyuan.

- Fonte oficial: https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1 (licença comunitária própria, conferir condições antes da redistribuição). A documentação indica 10 GB VRAM para geometria, 21 GB para textura PBR e 29 GB para execução conjunta. Avaliar etapas separadas ou variante 2mini conforme GPU local. Não presumir GPU em runner padrão do GitHub Actions; usar CI existente para validação e otimização Blender, não para inferência sem GPU compatível.
- Demo oficial: https://huggingface.co/spaces/tencent/Hunyuan3D-2.1 (página consultada mostra ZeroGPU; geração, cotas e exportação ainda não testadas). Sem conector Hunyuan encontrado; ambiente atual não expõe nvidia-smi ou dispositivos NVIDIA. Nenhuma inferência Hunyuan executada.
- [ ] Obter referências frontais originais, corpo inteiro, pose A, sem arma/capa/elmo; manter Caçador negro e identidade Murim documentada.
- [ ] Gerar candidatos Murim e Caçador com Hunyuan, PBR e exportar GLB sem custos adicionais; registrar modelo, parâmetros, licença e SHA256.
- [ ] Inspecionar geometria, malhas separáveis, posição de repouso, proporções, materiais, texturas e qualidade artística antes de qualquer integração.
- [ ] Reaproveitar rig de 21 ossos, morphs Blink/Focus/Smile, sockets, LODs e fallback V2; validar os 276 IDs e limites de triângulos no pipeline existente. Não alterar flag de produção nem inventários.

## Auditoria dos candidatos Hunyuan V3.1 recebidos — 29/11/2026

Arquivo fornecido pelo proprietário: `modelos.zip`, contendo dois GLBs. Geração e exportação efetuadas pelo proprietário no serviço Tencent HY 3D Global. Não foi necessária nova geração Meshy. Licença específica do serviço hospedado ainda não verificada para redistribuição; não publicar os binários originais no Git.

| Métrica verificada | Murim | Caçador |
| --- | ---: | ---: |
| Triângulos | 499.726 | 1.499.866 |
| Vértices | 313.238 | 893.096 |
| Bytes | 43.028.328 | 81.809.840 |
| Malhas / componentes após soldagem exata | 1 / 1 | 1 / 1 |
| Arestas abertas / não manifold após soldagem exata | 0 / 0 | 0 / 0 |
| Faces degeneradas (área <= 1e-12) | 0 | 0 |
| Altura na cena (unidades glTF) | 1,023027 | 1,121321 |
| Skins / animações / morph targets | 0 / 0 / 0 | 0 / 0 / 0 |
| Mapas incorporados | 3 PNG 4096x4096 | 3 PNG 4096x4096 |

SHA256 Murim: `932d780d56b7c6dca2bee7431773e657347c9c38689374c580d4f82bb32b261e`.

SHA256 Caçador: `c2f21224d6bf7d44219e8136b5abeda89f39cb873f66ed76a1b227e763cacf8b`.

Cabeçalhos GLB 2.0, índices, atributos POSITION/NORMAL/TEXCOORD_0 e coordenadas finitas verificados. Material contém mapas baseColor, normal e metallicRoughness; extensão KHR_materials_specular. A auditoria de arestas não certifica ausência de autointerseções nem qualidade de retopologia. Projeções diagnósticas de vértices com textura incorporada foram inspecionadas (frente/costas/perfil), não equivalentes a render PBR completo: Caçador tem capa longa e armadura fundidas ao corpo, pose com braços próximos ao tronco e tom de pele mais claro que o alvo artístico; Murim tem plataforma sob os pés, roupa e corpo unidos, braços mais afastados. Ambos têm uma única componente conectada, sem módulos substituíveis. Os candidatos excedem o orçamento Ultra de 350 mil triângulos total e o limite de 20 MB do pacote existente. Não substituir diretamente o GLB original.

- [x] Receber e inspecionar estruturalmente os dois GLBs Hunyuan V3.1, incluindo hashes, mapas e geometria; gerar e revisar projeções diagnósticas.
- [ ] Confirmar licença do serviço hospedado antes da publicação de ativos.
- [ ] Remover base do Murim; separar capa/armadura do Caçador e preparar corpo/vestes modulares. Corrigir tom de pele do Caçador e alinhar ambos à pose/escala do rig Carbon. Não retopologizar por simples decimação como se fosse rigging.
- [ ] Validar Blender, transferir pesos para os 21 ossos, preservar expressões e animações, validar encaixes e LODs; executar CI real dos novos candidatos.

Blender/bpy e ferramenta de simplificação de malha não estão presentes no ambiente desta auditoria. Nenhum novo rig, LOD ou GLB runtime foi produzido. A flag, o fallback V2 e o catálogo permanecem intactos. Esta atualização é documental; não representa CI dos novos modelos.

## Segunda geração Hunyuan V3.1 — candidatos base (v1.zip), 29/11/2026

Recebidos e inspecionados os dois GLBs do novo ZIP. Manter os anteriores como referências de vestimenta; preferir os novos como candidatos à adaptação anatômica, sem substituir runtime.

| Métrica | Murim | Caçador |
| --- | ---: | ---: |
| Triângulos | 498.860 | 500.000 |
| Vértices | 299.753 | 293.521 |
| Bytes | 43.989.388 | 39.379.748 |
| Componentes após soldagem exata | 1 | 1 |
| Arestas abertas / não manifold | 0 / 0 | 0 / 0 |
| Faces degeneradas (área <= 1e-12) | 0 | 0 |
| Altura em unidades glTF | 1,08716 | 1,13799 |
| Skins / animações / morph targets | 0 / 0 / 0 | 0 / 0 / 0 |
| Mapas PBR incorporados | 3 PNG 4K | 3 PNG 4K |

SHA256 Murim: `99bccc1f60ed5df7dba7a1354f3a0cd9895448517c452a01a46165f33efa03ad`.

SHA256 Caçador: `2af824707237ff89e47aedc8b8789603787914b9e12ede8e3fa25123352daa3e`.

Índices e posições finitas validados. Projeções diagnósticas texturizadas frente/costas/perfil inspecionadas, não equivalentes a render PBR completo: ambos sem armadura, capa ou pedestal aparentes; Caçador com camisa azul e calça escura, braços baixos, pele marrom; Murim com roupa marcial escura, braços mais afastados e cabelo comprido projetado para trás. Não são T-pose nem malhas modulares: corpo, roupas e cabelo permanecem unidos. Necessário ajustar pose de repouso ao rig A existente, separar ou reconstruir cabelo/roupas conforme encaixes e avaliar tom de pele do Caçador sob iluminação neutra. Nenhuma garantia de ausência de autointerseções. Ambos excedem orçamento Ultra total e limite de 20 MB do runtime. Não gerar novamente sem necessidade. Nenhuma integração, alteração de catálogo, rigging, decimação ou CI de novos modelos executada nesta revisão; verificar licença antes de publicação.

## Laboratório privado de rig Hunyuan — 29/11/2026

Processamento local dos GLBs de v1.zip via Python/NumPy/SciPy (Blender indisponível). Criados dois GLBs experimentais, sem publicação dos binários no Git. Transformação original incorporada à geometria, altura normalizada a 1,85 m, 21 joints com nomes e hierarquia do rig.py, posições de repouso estimadas a partir das projeções dos novos personagens, pesos heurísticos de até quatro influências. Não equivalem às matrizes canônicas do Carbon.

| Métrica | Murim | Caçador |
| --- | ---: | ---: |
| Triângulos | 498.860 | 500.000 |
| Joints | 21 | 21 |
| Erro máximo da soma dos pesos | 1,79e-7 | 1,79e-7 |
| Erro máximo de bind pose amostrada (m) | 2,03e-7 | 2,32e-7 |
| Deslocamento máximo amostrado na rotação sintética de braço 10 graus (m) | 0,1165 | 0,1139 |
| Bytes do GLB experimental | 51.188.180 | 46.429.020 |

SHA256 Murim rig lab: `f64c401b5cf1c6dc72dda9f66289ea034726d619372b7fcae4449a8b94fcb309`.
SHA256 Caçador rig lab: `90f4f411ddcba8a23c1e815ec37bd008651ab919892688d39d9c6ca8fd60cb42`.

Verificados limites de buffer, 21 joints, índices e imagens incorporadas idênticos ao original (hashes). Rotação sintética e bind pose validados numericamente em amostras; não equivalem a inspeção visual de deformação ou execução do Blender/Playwright. Entrega privada carbon_rig_lab.zip inclui dois GLBs, relatório JSON, projeção de pontos, script reproduzível e instruções. Nenhuma textura ou topologia original removida, sem morphs/animações; roupa/cabelo ainda fundidos, LOD e retarget canônico pendentes. Rig etapa 07 parcialmente executada; etapa 06 Blender não concluída. Não substituir runtime, catálogo, fallback ou flag. Licença de redistribuição continua pendente.

## Laboratório de LOD Hunyuan — otimização experimental

Gerados 8 GLBs privados com VTK 9.6.2, NumPy e Pillow, derivados dos dois protótipos rigados. Sem Blender, Meshopt, morphs, animações incorporadas ou retarget canônico. DecimatePro com preservação de bordas para Ultra/Alto; para Médio/Econômico, redução conservadora insuficiente (136782 faces Murim, 125754 Caçador) e teste alternativo QuadricDecimation com interpolação de UV/normais/pesos. A alternativa introduziu arestas abertas e não deve entrar no runtime.

| Estilo | LOD | Triângulos | Bytes | Textura px | Arestas abertas / não manifold (soldagem exata) |
|---|---|---:|---:|---:|---:|
| Murim | Ultra | 330000 | 19674272 | 1280 | 0 / 0 |
| Murim | Alto | 180000 | 18302164 | 2048 | 0 / 2 |
| Murim | Médio | 82000 | 7684536 | 1024 | 32975 / 2 |
| Murim | Econômico | 37000 | 4760504 | 1024 | 25156 / 12 |
| Caçador | Ultra | 330000 | 19859576 | 1536 | 0 / 0 |
| Caçador | Alto | 180000 | 16656964 | 2048 | 0 / 2 |
| Caçador | Médio | 82000 | 7261336 | 1024 | 23675 / 1 |
| Caçador | Econômico | 37000 | 4330136 | 1024 | 23776 / 14 |

Todos os arquivos têm 21 joints, até 4 influências, erro de soma de pesos <=1,79e-7, três imagens PNG verificadas, índices válidos, coordenadas finitas, zero faces degeneradas detectadas (limiar área 1e-12), tamanho <=20 MB e geometria dentro da reserva de cada LOD. Cabeçalhos GLB e limites de buffers foram verificados nos oito arquivos; não equivale a Khronos Validator, aprovação artística, ausência de autointerseção ou teste de animações. Ultra respeitou a checagem de arestas, mas ainda não aprovado para produção; Alto exige reparo; Médio/Econômico rejeitados para integração. Texturas Ultra reduzidas para caber em 20 MB; fonte 4K preservada no laboratório original. Entrega privada carbon_lod_lab.zip contém os oito modelos experimentais, relatórios SHA256 e script reproduzível. Etapas 10/11/12 parciais, sem publicação de ativos, mudança de runtime ou nova CI. Próximo gate: retopologia que preserve costuras UV, separação de roupa/cabelo, correção de pose, rig canônico, morphs e teste de deformação no Blender. Licença pendente.

## Reparo local do LOD Alto — 29/11/2026

A causa das arestas não manifold no LOD Alto foi identificada como pares de faces coincidentes com orientação oposta. Removidos apenas esses pares de índices, sem alteração dos atributos de vértice.

| Estilo | Triângulos | Faces removidas | Arestas abertas / não manifold | Conflitos de orientação |
|---|---:|---:|---:|---:|
| Murim | 179998 | 2 | 0 / 0 | 0 |
| Caçador | 179996 | 4 | 0 / 0 | 0 |

A soldagem por coordenadas exatas foi usada somente para auditoria geométrica; UVs, normais, posições, pesos, joints, materiais, imagens PBR e matrizes inverse bind são idênticos byte a byte aos GLBs Alto do laboratório anterior. Erro máximo de normalização dos pesos <= 1,79e-7; zero faces degeneradas detectadas (área <= 1e-12). SHA256 Murim: `79b1f076ac7d6f5453f7a20bd20d5cc0bf2728f72efdfcf96a904fff4c4d22ec`; Caçador: `9fd8fb5c58dae1a58112d06266d71a2c30af5a630aeb51690f97756cdf04b40d`. Entrega privada `carbon_topology_repair.zip` com dois GLBs Alto corrigidos, scripts e relatórios.

Tentativas no Caçador Econômico: decimação de geometria soldada com reconstrução heurística de UV chegou a 37 mil faces, 0 arestas abertas e 163 não manifold; alternativa quadric chegou a 37 mil faces, 2 abertas e 5 não manifold. Ambos rejeitados: respectivamente 35,38% e 21,06% das faces têm pelo menos uma aresta UV de comprimento > 0,10 (indicador heurístico de risco de distorção; fonte 0%). Não integrar esses candidatos. Médio/Econômico continuam pendentes de retopologia e transferência/baking de textura adequados. Ultra/Alto passam a checagem de arestas, mas não estão aprovados para produção. Blender, retarget canônico, morphs, modularização, inspeção visual, compressão Meshoptimizer, licença e CI continuam pendentes. Nenhum binário publicado e nenhuma alteração de runtime.

## LOD Médio — candidato geométrico Caçador

Novo teste sobre superfície soldada do GLB rigado, VTK DecimatePro com ângulo de 30°, preservação de topologia e remoção de 22 faces coincidentes com orientação oposta. Resultado geométrico persistido em NPZ: 81.978 triângulos, 40.996 vértices, zero arestas abertas, zero arestas não manifold, zero conflitos de orientação e zero faces degeneradas (área <= 1e-12). SHA256 NPZ: `12bd96aa7a3d1cb9a400ee6ee1cec05cf94e84e7f36cd744a6712af39a12a490`. Revalidação independente dos arrays concluída. Apenas geometria: sem UV, texturas, pesos ou GLB runtime neste candidato. Não confundir com homologação do perfil Médio. Caçador Econômico com ângulo 90° chegou a 36.654 faces após remoção de 346, 0 abertas e 3 não manifold; rejeitado. Execução atingiu limite de tempo antes de concluir os demais ensaios. Próximo gate: transferência/baking de UV e PBR e pesos da fonte, validação Blender e continuação dos três candidatos geométricos restantes. Sem alteração dos ativos de produção, sem gastos adicionais e sem nova CI.

## Retopologia dos quatro LODs inferiores — geometria e transferência de pesos

Reaproveitados GLBs Alto reparados para simplificação VTK DecimatePro. Ângulo 25° resolveu Murim Médio e Caçador Econômico. Murim Econômico exigiu remoção de 68 faces coincidentes e troca local de diagonal em duas faces (ângulo 30°). O Caçador Médio anterior foi revalidado. Todos os vértices retidos correspondem exatamente a posições da fonte rigada; transferidos joints/pesos da fonte, sem interpolação. Duplicatas por costura da fonte têm pesos idênticos. Removidos vértices sem uso nos NPZ ponderados.

| Estilo | Perfil | Triângulos | Vértices usados | Arestas abertas / não manifold | Faces degeneradas | Erro máx. soma pesos |
|---|---|---:|---:|---:|---:|---:|
| Murim | Médio | 81986 | 40907 | 0 / 0 | 0 | 1,19e-7 |
| Murim | Econômico | 36932 | 18380 | 0 / 0 | 0 | 1,19e-7 |
| Caçador | Médio | 81978 | 40986 | 0 / 0 | 0 | 1,79e-7 |
| Caçador | Econômico | 36954 | 18473 | 0 / 0 | 0 | 1,79e-7 |

Todos também têm zero conflitos de orientação, nomes dos 21 joints, matrizes inverse bind e até quatro influências normalizadas. SHA256 dos NPZ ponderados: Murim Médio 62e4333df643cb90aaae4dc1642eb6079178d479bf4918a0fba2747f053e4363; Murim Econômico 677bf314d97bfebcb1c53d9f0f4d5186d0bf0aaf745c7d3de009c6e9d2fc81e8; Caçador Médio 1524e18d2a8556fb4d1a6c79030c1691a7134a81aa553fdbd2ae12001ebfbe2a; Caçador Econômico 802da19864873ecaf306160fa586b5892547a7b4efac73a3738f341673110ee3. Entrega privada carbon_retopology_weighted.zip inclui NPZs, relatório e scripts; integridade ZIP verificada.

8/8 candidatos passaram na checagem de arestas; os quatro perfis inferiores são somente NPZs geométricos com pesos, ainda sem UV ou PBR transferidos. Não são GLBs finais. Checagem de arestas não certifica auto-interseções, singularidades de vértices ou deformações. Próximo gate: unwrap/baking dos três mapas PBR, validação visual no Blender, rig canônico, modularização, morphs, compressão e CI. Sem alteração de runtime ou publicação de binários; sem novos gastos.

## Laboratório UV/PBR — Econômico (29/11/2026)

Reprojeção experimental de três mapas PBR (base color, normal e metallic-roughness) da fonte rigada Hunyuan de 4K para atlas de 2048×2048, com ilha independente por face, 21 amostras por triângulo, preenchimento de borda e conversão aproximada de normais entre referenciais tangentes. VTK locator para projeção na superfície mais próxima. Primeira tentativa com 74 amostras atingiu limite de execução; a versão com 21 amostras concluiu os dois Econômicos.

| Estilo | Triângulos | Bytes | Distância p95 de projeção (mm) | Máximo (mm) | Arestas abertas / não manifold após soldagem exata |
|---|---:|---:|---:|---:|---:|
| Murim | 36932 | 14691376 | 1,433 | 13,731 | 0 / 0 |
| Caçador | 36954 | 14146072 | 1,226 | 22,080 | 0 / 0 |

Validação independente dos GLBs: buffers dentro dos limites, geometria e pesos idênticos aos NPZ ponderados por face, 21 joints e matrizes inverse bind preservados, UVs finitas com área positiva e ilhas em tiles únicos, três PNG 2K, zero degenerações de face, zero conflitos de orientação, arquivos inferiores a 20 MB. SHA256 Murim: 4333d37d8c863be12420bc6d0d577f3560f4308b4577c8db34ab56544d5ecd2f; Caçador: 380f5b23dc96cde6f66d88d36b626448edd604bbc4327aa166d610eb02b97ed0.

Projeções diagnósticas frente/costas/perfil com base color plano por face inspecionadas: preservam silhuetas e identidade, porém exibem triangulação aparente e possíveis artefatos. Não são renders PBR. Atlas por face aumenta vértices de renderização (110796 Murim, 110862 Caçador), desabilita mipmaps e pode sofrer aliasing ou projeção incorreta em superfícies próximas; não homologado para produção. Entrega privada carbon_uv_lab.zip, integridade ZIP verificada, inclui GLBs, diagnósticos, scripts e relatórios. Médio ainda precisa de UV/PBR. Rig canônico, modularização, morphs, animações, Blender, compressão Meshopt, licença e CI continuam pendentes. Nenhum ativo runtime alterado ou publicado; nenhum gasto adicional.

## Laboratório UV/PBR — Médio (29/11/2026)

Reutilizado o script de reprojeção dos Econômicos, 21 amostras/face, atlas 3072x3072, PNG dos três mapas PBR, sem mipmaps. Ambos os candidatos ponderados foram exportados e validados.

| Estilo | Triângulos | Bytes | Distância p95 (mm) | Máximo (mm) | Arestas abertas / não manifold |
|---|---:|---:|---:|---:|---:|
| Murim | 81986 | 30925904 | 0,587 | 4,396 | 0 / 0 |
| Caçador | 81978 | 29671536 | 0,443 | 4,772 | 0 / 0 |

Verificados buffers, igualdade da geometria e pesos aos NPZ por face, 21 joints e matrizes inverse bind, UVs finitas sem degenerações em tiles exclusivos, três mapas PNG de 3072x3072, zero faces degeneradas e zero conflitos de orientação. SHA256 Murim: 926e5b1db2580954f9bdc01ad179a6984d2bbde4507afb21b4858e1fdfa47db6; Caçador: 0b6029f53763b3580f9f2ff24ad26dfd4160e1e1ed16f3d1df22875f58ef8e6b. Diagnósticos frente/costas/perfil inspecionados: silhuetas preservadas, triangulação e artefatos aparentes; não são renders PBR. Ambos excedem 20 MB, não homologados. Entrega privada carbon_uv_medium.zip com GLBs, relatórios, diagnósticos e scripts; ZIP testado. Agora 8/8 GLBs experimentais texturizados e com checagem de arestas aprovada, 6/8 abaixo de 20 MB. Meshopt indisponível no ambiente atual; compressão, rig canônico, modularização, morphs, animações, inspeção Blender, licença e CI seguem pendentes. Nenhuma alteração de runtime ou binários publicados; sem novos gastos.

## Compactação alternativa dos LODs Médios — 29/11/2026

Meshoptimizer indisponível localmente; tentativa npm retornou EAI_AGAIN. Compactação alternativa: índices sequenciais removidos, joints U8 sem perda, UV/pesos U16 normalizados (soma inteira 65535), normais I16 normalizadas com KHR_mesh_quantization obrigatório. Posições, matrizes inverse bind, nodes e materiais preservados. JPEG RGB sem subamostragem de crominância, 3072x3072, com perdas nos três mapas; PNGs fonte preservados.

| Estilo | Bytes antes | Bytes depois | Triângulos | Q normal/base/MR | Erro angular p95 normal |
|---|---:|---:|---:|---|---:|
| Murim | 30925904 | 19540852 | 81986 | 95/94/94 | 3,306° |
| Caçador | 29671536 | 19821196 | 81978 | 96/96/96 | 2,722° |

Erro máximo UV <=7,65e-6, pesos <=1,10e-5 e normais geométricas <=1,53e-5. Ilhas UV únicas e não degeneradas; igualdade exata das posições, joints e inverse bind após leitura do arquivo emitido. PSNR normal/base/MR Murim 39,85/45,15/45,33 dB, Caçador 41,59/46,64/49,91 dB. SHA256 Murim 4c2546455d0dab377cbbae103ccd27bbb09fdde61b519b1e446fee82349a0e5e; Caçador 6222e2ff52550ac9c100a4fb67d1c884c460028ddefae738412e0c75fc9327a4. Entrega privada carbon_size_lab.zip com 2 GLBs, script e relatórios; ZIP testado. Inventário confirmou 8/8 candidatos abaixo de 20 MB. Isso não equivale a Meshopt, KTX2, render PBR, homologação artística ou teste de loader. Atlas por face sem mipmaps permanece experimental. Rig canônico, modularização, morphs, animações, licença, validação Khronos e CI pendentes. Nenhum ativo runtime alterado, nenhum binário publicado.

## Teste de adaptação aos pontos articulares canônicos — 29/11/2026

Reutilizados GLBs Alto corrigidos e coordenadas de cabeça/cauda de rig.py (larguras .97 Murim e 1.10 Caçador). Conversão Blender Z-up para glTF Y-up, rotação de arco mínimo preservando roll experimental, escala longitudinal estimada por segmento, skinning linear ponderado, recalculadas inverse binds e normais aproximadas. Não é equivalência das matrizes canônicas exportadas pelo Blender. UVs, materiais, imagens, pesos e índices mantidos.

| Estilo | Triângulos | Bytes | Deslocamento máximo de cabeça articular (m) | Razão de alongamento de arestas p99 | Novos conflitos face/normal | Arestas abertas / não manifold |
|---|---:|---:|---:|---:|---:|---:|
| Murim | 179998 | 18302708 | 0,1290 | 1,239 | 267 | 0 / 0 |
| Caçador | 179996 | 16657440 | 0,1950 | 3,368 | 724 | 0 / 0 |

Ambos: zero faces degeneradas detectadas e erro máximo de bind <=5,37e-8. SHA256 Murim 81a92bb3519423b02f4f3a75f4f171287b38eaabc06225db70857287c51c2206; Caçador 37db0bfb2c51eba4fd5767bbd73c871f082030b841198913e1a2a52cf26ce36c. Rejeitados para runtime: deformações excessivas e conflitos de normais, sobretudo Caçador. Não propagar aos demais seis LODs. Entrega privada carbon_canonical_lab.zip (dois GLBs rejeitados para diagnóstico, scripts, comparação projetada e relatório), ZIP testado. Blender indisponível: corrigir landmarks, máscaras de pesos e matrizes canônicas com revisão visual e testes de animação/socket; modularização real de cabelo/roupas permanece pendente. Nenhuma alteração de catálogo, runtime ou binário publicado; nenhuma nova CI executada.

## Refinamento dos pesos por difusão na superfície

Teste sobre GLBs Alto reparados: grafo de arestas após soldagem exata, difusão de pesos com vizinhos ponderados pela distância, quatro maiores influências renormalizadas e reaplicação do retarget experimental. Comparação com adaptação anterior: Murim 320 iterações, conflitos face/normal 267→255, alongamento p99 1,239→1,129; Caçador 80 iterações, conflitos 724→433, alongamento p99 3,368→2,309. Intensidades inferiores por vezes pioraram conflitos; varredura adicional atingiu limite de tempo. Ambos os candidatos selecionados têm zero arestas abertas/não manifold, zero degenerações, 21 ossos, erro de bind <=5,37e-8 e tamanho abaixo de 20 MB. SHA256 Murim 113a5d938618707297807b1fc57d9e5e6573ddb870097a80f0f56a7ed99aecd1; Caçador 53696f4a0bec050afd0fbdb7d2dd65e22b6b38af04c76a2d39141bf0e9e9ca3d. Entrega privada carbon_weight_refinement.zip, integridade ZIP testada. Ambos rejeitados para runtime: conflitos persistem, sem homologação visual, sem matrizes canônicas Blender. Próxima etapa deve priorizar ajuste artístico de landmarks e máscaras no Blender em vez de simplesmente aumentar difusão, que pode espalhar influência indesejada. Sem alterações de produção, sem publicação de binários ou nova CI.

## Estação de revisão anatômica Blender — 29/11/2026

Reanálise dos dois GLBs Alto pré-retarget e candidatos refinados: Murim 255 novos conflitos face/normal, 194 associados predominantemente às coxas, 1 à mão e 60 aos demais ossos; Caçador 433, 226 coxas, 117 mãos e 90 demais. Centros de faces na pose fonte registrados em hotspots.json. Medida heurística, não certifica colisões. Entrega privada carbon_blender_review.zip (23.926.158 bytes, SHA256 82dea7084f36051b29e07de444c2d15ce95f64fb2a92a87f88186955f249d47e), ZIP verificado. Inclui fontes Alto reparadas, análise executada, script Blender e launcher PowerShell para instalação Steam. Script prepara dois .blend com referência canônica não deformante, marcadores de conflito, poses sintéticas de inspeção e relatório das matrizes Blender. Sintaxe Python e especificação de 21 ossos verificadas; execução Blender não realizada por indisponibilidade de Blender/bpy. Não afirmar geração de .blend ou correção anatômica. Rig final, modularização, morphs, animações, licença e CI continuam pendentes. Nenhuma alteração de runtime ou publicação de binários.

## Laboratório Blender + AccuRIG — 30/11/2026

**Estado atual:** candidatos de alta fidelidade trabalhados localmente no Blender 5.3.0 via MCP, com AccuRIG 2.1.1. Esta linha experimental sucede os ensaios anteriores (que permanecem como histórico); não substitui o pacote procedural de 21 ossos na main. Os resultados abaixo provêm dos relatórios e testes locais do laboratório, não de uma nova CI. Não se presume que os modelos locais sejam os GLBs pagos do Meshy: a proveniência exata e as licenças dos assets devem ser verificadas antes de distribuição.

### Rig, pesos e expressões

- Ambos os FBXs foram importados após rigging corporal e dos dedos no AccuRIG, com 101 ossos de origem, 61 grupos de pesos iniciais, UV preservado e restauração dos materiais PBR a partir das fontes Blender. Normalização para até quatro influências por vértice, zero vértices sem pesos. Cada personagem tem aproximadamente 1,85 m; LOD Alto de cada um tem 179.800 triângulos. Caçador: 89.896 vértices; Murim: 89.812.
- Três morphs experimentais Blink, Focus e Smile transferidos por correspondência topológica; falta homologação visual. Grip_R/L do contrato anterior não fazem parte dos novos GLBs do Caçador; a flexão usa ossos. Dois ossos não deformantes de capa restaurados em cada candidato, totalizando 103 ossos, com 11 sockets legados. A convenção lateral física CC é invertida em relação aos nomes L/R do rig antigo; documentar e testar o mapeamento.
- Caçador V7: refinamento de cotovelos/joelhos eliminou 786 ocorrências de estiramento de arestas acima de 2× nas quatro poses sintéticas daquele ensaio. Suavização de dedos V2 reduziu 1.638 para 111 ocorrências em ensaio independente, mas aumentou influência cruzada (1.110→2.781 vértices com mais de 0,1 em dois grupos de dedos). V4 escolheu flexão parcial coordenada sem ocorrências acima de 2× em 11 amostras; não é fechamento completo nem independência dos dedos.
- Murim V8: oito rotações sintéticas de ±65° nos cotovelos/joelhos, 629→142→0 ocorrências de estiramento acima de 2×, após dois ajustes locais. Murim V9: 4.703 vértices ajustados, 40 testes independentes dos dedos, 1.131→187 ocorrências (83,5% de redução); 25/40 testes ainda apresentam estiramento acima de 2×. Influência cruzada aumentou moderadamente; máximo de quatro pesos, zero vértices sem pesos, oito testes corporais continuam com zero ocorrências.
- Murim V10: flexão parcial coordenada das duas mãos em 11 amostras, zero ocorrências acima de 2×, razão máxima 1,907. Não comprova fechamento total, isolamento perfeito ou ausência de auto-interseções.

### Arsenal e animações

| Ensaio local | Caçador V7 | Murim V11 |
| --- | --- | --- |
| Sockets | 11 | 11 |
| Equipamentos avaliados em repouso | 74/74 sem interseções | 65/74 sem interseções |
| Empunhadura experimental | Zero interseções nas poses amostradas; contato insuficiente | Zero interseções nas três poses amostradas; zero vértices do cabo a menos de 6 mm na configuração selecionada |
| Clipes retargeted | idle, cultivate, attack | idle, cultivate, attack |
| Aprovação artística / runtime | Pendente | Pendente |

Murim: peitorais 12/12, calças 24/24, botas 24/24, elmos 4/12, partes da capa 1/2 sem interseções em repouso. Oito elmos e uma parte da capa ainda colidem; cintura não foi auditada. A ausência de interseções não garante ajuste: distâncias medianas à superfície podem ser grandes nos dois personagens. Sabres permanecem experimentais/ocultos; não promover o encaixe sem contato e revisão visual. A auditoria não cobre todo o catálogo, combinações cruzadas, colisão em movimento ou física do tecido/cabelo.

Murim V11: retarget direto das curvas quaternion de 21 ossos do rig legado para o AccuRIG, amostradas de três em três quadros, sem translação da raiz. Teste com Action vinculada explicitamente, 13 amostras por clipe: idle e cultivate sem ocorrências acima de 2×; attack com até uma ocorrência por amostra, máximo 2,157×. Deslocamento máximo medido de 0,0198 m (idle), 0,3898 m (cultivate) e 0,5582 m (attack). Primeiro ensaio via NLA mostrou idle/cultivate estáticos, portanto a exportação e reprodução efetiva ainda precisam de validação. Caçador V7: ensaio anterior com nove amostras por clipe; attack com até oito arestas acima de 2×, máximo 2,148×; movimento dos demais clipes e exportação precisam de verificação independente.

### LODs e GLBs — Caçador V7 (local)

| Perfil | Triângulos de corpo | Bytes do GLB |
| --- | ---: | ---: |
| Econômico | 36.000 | 3.602.324 |
| Médio | 81.000 | 10.742.300 |
| Alto | 179.800 | 11.701.596 |
| Ultra | 300.000 | 12.788.220 |

Quatro GLBs locais com Meshopt, 103 joints, 11 sockets, uma malha de avatar, três morphs e três clipes; todos menores que 20 MB e comando glTF Transform validate com código de saída 0. Advertências: extensão EXT_meshopt_compression não integralmente suportada pelo validador, tangentes geradas em runtime e nó skinned não raiz. Texturas reduzidas a 1024 no Econômico e 2048 nos demais. Limites totais com acessórios/aura e carregamento no Three.js não foram homologados. Murim: quatro LODs da nova linha AccuRIG ainda não exportados/validados; não confundir com GLBs de ensaios de 21 ossos anteriores.

### Evidências e checkpoints locais

Diretório do laboratório: `accurig_v3/` (fora do Git). Arquivos não publicados; não são artefatos da CI:

- Caçador: `cacador-accurig-v7-lods.blend`, `runtime_v7_validated/cacador-{economy,medium,high,ultra}-accurig-v7.glb`, `cacador-v7-final-validation.json`, `cacador-v7-animation-stress.json`, `cacador-v7-equipment-audit.json`.
- Murim: `murim-accurig-jointblend-v8.blend`, `murim-accurig-fingers-v9.blend`, `murim-accurig-sockets-grip-v10.blend`, `murim-accurig-arsenal-animated-v11.blend`; relatórios `murim-v8-jointblend-validation-pass2.json`, `murim-v9-finger-validation.json`, `murim-v10-sockets-grip.json`, `murim-v11-equipment-audit.json`, `murim-v11-animation-direct-validation.json`, `murim-v11-weapon-orientation.json`.
- Prévia giratória dos dois modelos em pose neutra: `previa_gif/carbon-avatar-v3-cacador-murim.gif`, 720×530, 24 quadros, loop. Não é inspeção de animação ou homologação.

### Gates específicos da linha AccuRIG

- [x] Importação, normalização dos pesos, transferência inicial de morphs, restauração de sockets e ossos de capa nos dois estilos.
- [x] Ensaios sintéticos de articulações e flexão parcial coordenada dos dois estilos.
- [x] Quatro GLBs Caçador V7 exportados e checagem local inicial.
- [ ] Finalizar empunhadura real, independência dos dedos, elmos e capa do Murim, colisões em movimento, anatomia/expressões e aparência de todos os LODs.
- [ ] Gerar os quatro GLBs Murim, otimizar e validar; corrigir advertências e confirmar clipes em loader real para ambos.
- [ ] Versionar/adaptar o contrato do rig de 21 para 103 ossos e modularização antes de empacotar; preservar fallback V2, IDs, inventário e regras econômicas. Não relaxar os gates existentes sem testes equivalentes.
- [ ] Verificar direitos de uso/distribuição; integrar em ambiente isolado, executar CI/Playwright dos novos assets, validar limites de triângulos totais e desempenho físico PC/mobile, obter aprovação visual.
- [ ] Publicação somente após autorização e gates; manter `ENABLE_ARSENAL_V3=false` e fallback V2.

Nenhum novo gasto nas etapas Blender/AccuRIG. Nenhuma mudança de código, ativos runtime, banco, flag ou deploy decorrente deste registro. Os resultados das CIs anteriores da main não certificam estes candidatos locais.
