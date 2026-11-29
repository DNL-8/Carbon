# Avatar V3 — anatomia e rosto PC

Laboratório originado na branch feature/avatar-v3-high-poly, integrado à main em 0bbab99. Avatar V2 permanece disponível; V3 desabilitado por padrão. As fases abaixo são registros históricos; o estado atual consta ao final e em ARSENAL-V3.md. Sem deploy ou release. Pipeline em avatar-v3-ci.yml substitui avatar-v3-anatomy.yml.


> Diretriz vigente de 29/11/2026: V3 tem 250 equipamentos principais em cinco slots (50 por slot), 26 capas cosméticas, 276 itens ao todo, sete raridades, 30 conjuntos e 60 famílias visuais planejadas. Os 104 IDs são legados; preservar dados, propriedade, economia, progresso e compatibilidade, não obrigatoriamente os modelos antigos. Refinar ou substituir protótipos dos dois personagens e equipamentos em Blender, sem Meshy. Manter fallback V2 e V3 desativado até homologação física/artística, CI final e autorização. Consulte [checklist Blender](../../../docs/CHECKLIST-AVATAR-V3-BLENDER.md).

## Fluxo histórico
Matrix Murim/Caçador, fail-fast e concurrency; caches de pacotes APT, pip, npm e Bun (instalação APT ainda necessária). Geração procedural Blender, validação independente Trimesh/NumPy, compressão glTF Transform Meshoptimizer, capturas Blender e teste Chromium desktop do GLB comprimido. Artefatos por sete dias; sem binários no Git. Não alterar branch protection. Não adicionar dependências ao aplicativo.

## Executar localmente
Blender instalado com exportador GLB e NumPy:
```powershell
blender -b --factory-startup --python-exit-code 1 --python frontend/experiments/avatar-v3/anatomy.py -- avatar-v3-output murim generate
python -m pip install numpy==2.3.5 trimesh==4.11.1
python frontend/experiments/avatar-v3/validate_mesh.py avatar-v3-output/murim/murim-desktop.glb --report avatar-v3-output/murim/validation-report.json
blender -b --factory-startup --python-exit-code 1 --python frontend/experiments/avatar-v3/anatomy.py -- avatar-v3-output murim render
```

## Orçamentos e limitações
Escultura inicial >=300 mil triângulos; candidato Ultra PC com corpo de aproximadamente 200 mil e detalhes de até 150 mil, total máximo de 350 mil triângulos, GLB <=20 MB. Meta de 1–5 milhões para fonte artística. Perfis previstos nesta fase histórica: Alto <=200 mil, Médio <=100 mil e Econômico <=50 mil triângulos. Não reduzir a versão Ultra para 50 mil. A decimação não equivale a retopologia ou baking. Validação verifica índices, finitude, degeneração, orientação, volume, fechamento e orçamento; não certifica auto-interseções ou qualidade artística. Teste Chromium verifica decodificação, triângulos, altura e capturas, não comparação pixel-a-pixel nem FPS físico. Custo adicional zero é meta, não garantia de cobrança; monitorar armazenamento e cache do GitHub.

- [x] Pipeline implementado.
- [x] CI anatômica aprovada em fa2ea38: 150.000 triângulos desktop por personagem, fontes de 2.435.944 e 2.723.400 triângulos, zero erros geométricos.
- [ ] Revisão visual das capturas e aprovação da fase facial.
- [x] Protótipos de olhos, íris, pupilas, pálpebras, sobrancelhas, lábios e morph targets Blink/Focus/Smile implementados.
- [x] CI facial aprovada em 1883655: 164.720 triângulos em ambos, 12 partes faciais, zero erros e três morph targets preservados.
- [x] Protótipo de cabelos modulares implementado, estilos distintos.
- [x] CI de cabelos aprovada em 17acc76 (Murim e Caçador); revisão artística e compatibilidade com elmos continuam pendentes.
- [ ] Anatomia artística, retopologia, rig, materiais, expressões e equipamentos.
- [ ] Drei, pós-processamento, HDRI, texturas WebP/KTX2 quando houver ativos apropriados.
- [ ] Testes de regressão visual com baselines aprovados e PC físico.

Não executar prepare.mjs do V2 na main. Nenhuma alteração de inventário, progresso, API ou banco.

## Fase 2: rosto
A anatomia recebe recessos orbitais e proporções de mandíbula diferenciadas; o GLB recebe malhas faciais fechadas e três morph targets iniciais. O teste desktop verifica nomes e acionamento após compressão, com capturas de rosto neutro e expressões. Os morphs são deformações locais simples, não rig facial completo ou anatomia ocular certificada. A escultura .blend contém a base facial fundida; os detalhes são gerados de forma reproduzível no GLB. Ainda não há cabelo, UV, texturas ou aprovação artística.

## Fase 3: cabelos
Cabelos procedurais com coroa, mechas fechadas curvas e afuniladas, franja acima dos olhos, estilo curto penteado para Caçador e comprido com amarração para Murim. Malhas Hair_ independentes permitem ocultação futura com elmos. O teste Chromium verifica presença, visibilidade e capturas; não certifica colisões, dinâmica, cabelo por fios ou qualidade artística. Limite histórico de 200 mil triângulos, posteriormente elevado a 350 mil. Sem dependências novas.

## Direção artística aprovada pelo proprietário — Caçador
Mercenário de fantasia medieval europeia, pele negra (material marrom médio quente em RGB linear, clareado conforme solicitação do proprietário), mandíbula quadrada, sobrancelhas marcadas, cabelo curto penteado para trás e barba aparada. Murim permanece inalterado. Paleta futura: couro gasto, aço envelhecido, tecido azul-escuro e Mana azul. A próxima etapa de vestimentas deve usar gambeson, cintos e peças funcionais de mercenário, não armadura futurista. Os testes do navegador conferem material de pele e sete peças de barba exclusivamente no Caçador; não substituem aprovação visual. Nenhuma alteração de identidade de usuários ou dados de perfil.

## Fase 4: vestimentas-base
Murim: túnica escura, lapelas cruzadas, saia bipartida, acabamento bronze, mangas e botas. Caçador: gambeson azul-marinho, quilting geométrico, calças escuras, cinto, bolsas de couro e botas. Peças Cloth_ separadas, materiais próprios e capturas aproximadas. Na fase 4, o corpo desktop foi reduzido de 150 mil para 135 mil triângulos para respeitar o limite anterior de 200 mil; com o novo orçamento Ultra aprovado, o corpo passa para aproximadamente 200 mil. A escultura original permanece. A CI repete todos os testes anteriores e verifica presença das roupas e materiais após compressão. Roupas são volumes fechados estáticos sobrepostos: ajuste visual, colisão, skinning, física, costuras finas, UV e baking continuam pendentes. Sem equipamentos de inventário, sem alteração de produção.

## Orçamento Ultra PC — aprovado pelo proprietário

Corpo: alvo de 200.000 triângulos (tolerância de até 1.000 abaixo do alvo na decimação). Todos os demais detalhes: teto independente de 150.000 triângulos. Personagem equipado: teto total de 350.000 triângulos. A geração verifica os dois limites separadamente e o total; o validador Trimesh e o teste Chromium verificam o total do GLB. GLB continua limitado a 20 MB. A futura composição dos equipamentos deverá contabilizar todas as peças visíveis, sem multiplicar o orçamento pelo número de equipamentos cadastrados.

| Categoria | Alocação indicativa |
|---|---:|
| Corpo | 200.000 |
| Rosto e expressões | 25.000 |
| Cabelos e barba | 25.000 |
| Vestimentas | 30.000 |
| Elmos e armaduras | 40.000 |
| Armas e capas | 20.000 |
| Reserva | 10.000 |
| Total | 350.000 |

Alocações dentro dos detalhes são flexíveis; o teto de 150 mil para o conjunto é obrigatório. A fase de vestimentas foi aprovada em d9e8f92 (CI 46181504657): Murim 180.896 e Caçador 187.520 triângulos, incluindo teste de tom de pele, com corpo anterior de 135 mil. Mantidas as demais malhas, os novos totais esperados são cerca de 245.896 e 252.520 triângulos; os valores reais serão medidos na CI. Perfis gráficos, LOD e controles de qualidade no aplicativo ainda não estão implementados. A meta de 60 FPS depende de hardware físico. Avatar V2 e main intactos.

## Fase 5: elmos e armaduras
O orçamento 350 mil foi aprovado em 9fbc29a (CI 46182322873): corpo 200.000, totais 245.896 Murim e 252.520 Caçador. Novos protótipos de elmo aberto, guarda de pescoço, laterais, rebites, placas de tórax/costas, ombreiras laminadas, braçadeiras, grevas e placas de quadril. Caçador usa aço envelhecido; Murim usa bronze escuro e dourado. Setores curvos com espessura e bordas fechadas; até 40 mil triângulos para elmos e armaduras em conjunto. Exportação de GLBs separados de elmo/armadura além do candidato completo, com nomes modulares Helm_ e Armor_. O navegador testa equipar/desequipar, ocultação e restauração do cabelo e orçamento. Visor aberto não cobre a linha ocular por projeto; ainda não há certificação de encaixe, colisão, skinning, sockets, compatibilidade cruzada ou integração com os 104 itens. Prova visual e CI pendentes. Perfil Alto padrão e adaptação de qualidade continuam planejados para a integração do avatar.

## Referência artística principal — Murim Login

Decisão do proprietário: o avatar Murim deve se inspirar no manhwa **Log-in Murim (Murim Login)**, de fantasia marcial, e não apenas em referências wuxia genéricas. Referência oficial: https://tapas.io/series/log-in-murim/info . Direção proposta: silhueta de artista marcial, roupas em camadas, faixas e lapelas, equipamentos de seitas marciais, armas tradicionais, poses de cultivo e efeitos de Qi. Criar modelos, ornamentos e texturas originais, sem reproduzir ilustrações oficiais ou alegar afiliação. Revisar os protótipos anteriores à luz desta direção antes da aprovação artística. Caçador mantém a identidade própria já aprovada: mercenário medieval europeu de pele negra em tom marrom médio quente, cabelo curto e barba aparada; Mana azul. Preservar os 104 itens, IDs e categorias do Arsenal e o orçamento Ultra de 200 mil triângulos de corpo + 150 mil de detalhes. Esta alteração é documental; não muda os modelos, nem a main, nem a produção.

## Fase 6: armas e capas
Murim Login inspira a direção marcial do sabre original e da capa vinho com acabamento dourado; Caçador mantém espada longa medieval, guarda de aço, empunhadura de couro e capa de lã azul-marinho. Malhas fechadas Weapon_ e Cape_ independentes, lâminas com seção facetada, punhos, pomos, guardas, dobras de capa e fechos. Exportação modular de weapon.glb e cape.glb, além de elmo e armadura. Limite combinado de 20 mil triângulos para armas/capas e teto total de 350 mil. O teste Chromium confere nomes, presença e alternância dos novos equipamentos e capturas do conjunto. A mão usa posicionamento estático aproximado; pegada, encaixe, colisões, rig, física do tecido e compatibilidade cruzada ainda pendentes. Não são todos os 104 itens, apenas os primeiros protótipos. Revisão visual e CI pendentes. Avatar V2 preservado.

## Arsenal V3 — decisão de expansão
Aprovados cinco slots (Elmo, Peitoral, Calça, Botas, Arma), 250 itens principais, 7 raridades, capas antigas como cosméticos adicionais. Ver [plano e checklist](ARSENAL-V3.md) e [mapeamento preparatório](arsenal-v3-plan.json). Substitui o antigo objetivo de 104 itens principais; nenhum item possuído é removido. A fase de armas e capas foi aprovada na CI 46183256314. A expansão do catálogo ainda não foi aplicada ao aplicativo.

## Avatar/Arsenal V3 — integrado à main

Em 28/11/2026, a main recebeu o commit `0bbab99` por fast-forward. V2 permanece disponível; V3 é experimental e `ENABLE_ARSENAL_V3=false` por padrão. A integração não constitui deploy nem ativação em produção.

V3 oferece 250 peças principais (elmo, peitoral, calça, botas e arma) e 26 capas cosméticas, com 104 IDs legados preservados, equipamento cruzado Murim/Caçador, rig de 21 ossos, morphs, animações procedurais e PBR. LOD real com limites totais Ultra 350 mil, Alto 200 mil (padrão), Médio 100 mil e Econômico 50 mil triângulos, incluindo acessórios e efeitos. Seleção manual e redução automática conservadora; carregamento sob demanda.

Evidências no SHA `bae4f71`: [CI Avatar](https://github.com/DNL-8/Carbon/actions/runs/46199924106) (21 testes e dois previews) e [CI aplicação](https://github.com/DNL-8/Carbon/actions/runs/46199924202) (201 Python, 36 Playwright, Android e Alembic). A CI da main após integração não foi confirmada nesta revisão documental. Restam hardware físico, aprovação artística, clipping em movimento, empacotamento de deploy, backup e migrações autorizadas. Não usar FPS de software como medida de GPU física.

[Checklist atualizado](ARSENAL-V3.md).
