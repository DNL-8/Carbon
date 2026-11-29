# Arsenal V3 — plano aprovado


> Diretriz vigente de 29/11/2026: V3 tem 250 equipamentos principais em cinco slots (50 por slot), 26 capas cosméticas, 276 itens ao todo, sete raridades, 30 conjuntos e 60 famílias visuais planejadas. Os 104 IDs são legados; preservar dados, propriedade, economia, progresso e compatibilidade, não obrigatoriamente os modelos antigos. Refinar ou substituir protótipos dos dois personagens e equipamentos em Blender, sem Meshy. Manter fallback V2 e V3 desativado até homologação física/artística, CI final e autorização. Consulte [checklist Blender](../../../docs/CHECKLIST-AVATAR-V3-BLENDER.md).

## Estrutura

250 equipamentos principais, distribuídos em cinco slots. Os 26 mantos e capas existentes ficam fora dessa contagem, como cosméticos opcionais; a transição deve preservar propriedade, IDs e benefícios antigos até que a migração seja validada.

| Slot | Murim | Caçador | Universal | Total | IDs antigos preservados | Novos IDs necessários |
|---|---:|---:|---:|---:|---:|---:|
| Elmo | 23 | 23 | 4 | 50 | 26 | 24 |
| Peitoral | 23 | 23 | 4 | 50 | 26 | 24 |
| Calça | 23 | 23 | 4 | 50 | 0 | 50 |
| Botas | 23 | 23 | 4 | 50 | 0 | 50 |
| Arma | 23 | 23 | 4 | 50 | 26 | 24 |
| Total | 115 | 115 | 20 | 250 | 78 | 172 |

Universais são equipamentos sem requisito exclusivo de uma trilha (não necessariamente gratuitos). Os dois itens iniciais continuam iniciais. A trilha de aquisição não restringe o personagem que pode usar uma peça já possuída.

| Raridade | Por slot | Total |
|---|---:|---:|
| Comum | 13 | 65 |
| Incomum | 11 | 55 |
| Raro | 9 | 45 |
| Épico | 7 | 35 |
| Lendário | 5 | 25 |
| Mítico | 3 | 15 |
| Divino | 2 | 10 |

A meta de cinco lendários por slot exige revisar alguns itens antigos: não reduzir silenciosamente sua raridade, preço pago ou benefícios. Planejar a classificação e comunicar diferenças antes da migração. Trinta conjuntos e sessenta famílias visuais são metas, não modelos já entregues.

## Plano de compatibilidade e execução

- [x] Decisão de estrutura, raridades e direção artística.
- [x] Mapeamento dos 104 IDs existentes, em arsenal-v3-plan.json.
- [x] Criar 172 IDs principais adicionais, sem recriar os 78 principais existentes.
- [x] Preservar os 26 IDs de capas como cosméticos separados; modo legado reversível para preservar bônus.
- [x] Definir raridades, aquisição, bônus e balanceamento experimental dos 250 itens; testes de requisitos aprovados.
- [x] Atualizar contratos FastAPI e TypeScript, persistência e migrações Alembic com proteção contra perda de dados.
- [x] Adicionar cinco slots no Arsenal e compatibilidade cruzada; validar preservação dos IDs, inventários e conjuntos em testes descartáveis.
- [x] Integrar protótipos modulares, sockets, calças e botas; testes de integração nos dois estilos. Encaixe artístico ainda pendente.
- [x] Perfis Ultra 350 mil, Alto 200 mil padrão, Médio 100 mil, Econômico 50 mil e adaptação gráfica aprovados. Carregamento sob demanda por estilo/perfil; GLB compartilhado ainda inclui peças ocultas, acessórios procedurais apenas quando equipados.
- [ ] Testar em hardware real e homologar antes da main e do deploy.

Referência Murim: Log-in Murim. Caçador: mercenário medieval europeu, pele marrom média quente. Arte original, não reproduções de ilustrações.

Status: plano aprovado e mapeamento preparatório, sem alteração do catálogo ativo, banco, inventários ou produção.

## Catálogo experimental gerado
`arsenal-v3-catalog.json`: 250 principais (78 antigos e 172 novos) e 26 cosméticos legados. Nomes originais preservados; novos nomes exclusivos por ID. Seis promoções de raridade propostas, sem aplicar mudança aos atributos, preços ou raridades do catálogo ativo. Novos itens têm balanceamento e modelo pendentes; não são compráveis. Validação independente em `validate_arsenal.py` e workflow `arsenal-v3-ci.yml`. A validação desta etapa é estrutural, não econômica. Nenhuma alteração em produção.

## Conjuntos e famílias — classificação experimental
30 conjuntos: dez legados preservados integralmente, nove novos Murim, nove novos Caçador e dois universais. Cada novo conjunto tem pelo menos uma opção em todos os cinco slots. Os antigos mantêm seus membros e bônus, inclusive capas; não recebem bônus novos automaticamente. Sessenta famílias visuais planejadas (12 por categoria); classificação de cada item principal por família; famílias sem itens compatíveis ficam reservadas para revisão visual, sem forçar uma silhueta incorreta. Bônus novos, geometria e aprovação artística continuam pendentes. A classificação inicial usa nomes e trilhas e deve ser revisada antes da implementação. CI estrutural anterior aprovada: 46184550180.

## Balanceamento experimental
A CI dos conjuntos/famílias foi aprovada (46184787078). Os 172 novos itens receberam proposta de compra, requisito, preço, atributo especializado e pontuação. Preços base por estágio: 25/90/160/260/400/600/850/1100 moedas; calças/botas custam 60% arredondados para cima ao múltiplo de 5 e dão 1–5 pontos percentuais em um atributo, contra 3–14 nos novos slots principais. Universais exigem uma das duas trilhas explicitamente, não acesso gratuito; divino exige o estágio final disponível em cada trilha. Raridades altas novas foram redistribuídas entre Murim e Caçador para evitar concentração universal, sem alterar cotas por slot ou registros legados. Conjuntos novos: +4% com duas peças, +10% com quatro, sem acumular os limiares ou acrescentar bônus na quinta. A economia agregada, sinergia dos cinco slots, transição de bônus legados de capa e compatibilidade do backend precisam de simulação e homologação antes de ativar. Valores são proposta experimental, não preços ativos.

## Simulação econômica e preparação de integração
CI estrutural do balanceamento aprovada (46184950800). Cenários sintéticos reproduzem a regra conservadora do simulador legado, sem bônus de equipamento, compras legadas ou dados pessoais; a coleção nova custa 32.465 moedas. A simulação compra todos os 172 novos itens por ordem de desbloqueio/preço, não prescreve frequência de treinos e não prevê o progresso real. Resultado calculado na geração do plano:

| Sessões/semana (cenário) | XP base | Novos itens em 28 dias | Dia de coleção nova | Maior espera (dias) |
|---|---:|---:|---:|---:|
| 4 | 120 | 23 | 605 | 225 |
| 5 | 120 | 23 | 494 | 185 |
| 4 | 220 | 48 | 467 | 224 |
| 5 | 220 | 53 | 379 | 182 |

Limites superiores conservadores de bônus agregados (pontos percentuais, não necessariamente atingíveis):

| Atributo | Legado 4 slots | Proposto 5 slots | Hipótese com capa legada ativa |
|---|---:|---:|---:|
| xpBonusPercent | 80 | 70 | 92 |
| coinBonusPercent | 73 | 64 | 83 |
| bossDamageBonusPercent | 65 | 61 | 79 |

Não ativar a soma de capa legada com cinco slots sem decidir uma regra compatível e testar inflação; preservar o modo de equipamento legado como alternativa durante a migração. Backend atual `backend/app/equipment.py` usa SLOTS de quatro posições, RARITY_ORDER de quatro níveis e bônus de conjunto 2/4. A migração deve versionar o contrato, validar tipos/requisitos universais e aquisição no servidor, preservar IDs e inventários e manter leitura legada até homologação. Ainda não há mudança de API, banco, economia ativa ou frontend. Nova CI de simulação configurada.

## Backend V3 — primeira etapa isolada
`backend/app/equipment_v3.py` implementa validação dos cinco slots, preservação de aliases e IDs desconhecidos para recuperação, conversão não destrutiva de conjuntos antigos, posse obrigatória, requisitos por rank/reino/qualquer trilha, cotação de aquisição sem débito, e prévia de bônus 2/4. A capa tem efeito visual somente na prévia V3; cálculo legado continua intacto e nenhuma recompensa ativa foi alterada. Não há endpoint, persistência ou migração automática nesta etapa. A próxima etapa deve definir a coexistência de loadouts V2/V3, transações de compra e teste PostgreSQL descartável, antes de expor rotas e regenerar tipos OpenAPI. O catálogo é passado explicitamente à camada experimental; não depende do diretório frontend em runtime de produção. Oito testes isolados incluídos na CI, ainda não homologados no banco.

## Persistência e transações V3
Regras Python confirmadas pela CI 46185484064 (8/8); geometria experimental anterior aprovada em 46185484054. Revisão Alembic 0002 adiciona tabela isolada `fitness_arsenal_v3` com propriedade nova e equipamento V3, sem modificar ou duplicar propriedade V2. Downgrade recusa apagar dados V3 existentes. Leitura combina inventários, importa apenas na ausência de estado V3 e não sobrescreve loadouts antigos. Compra de item antigo usa operação V2; novas compras compartilham bloqueio do progresso por dono, preço de servidor, débito e ledger na mesma transação; equipar exige posse. CI PostgreSQL descartável inclui migração, paridade e compras concorrentes/rollback/isolamento. Nenhuma rota nova ativa nem migração de produção; bônus efetivos de treino continuam V2 até integração completa.

## API versionada V3
CI PostgreSQL 46186118341 aprovada: 12 testes, Alembic upgrade/downgrade vazio, verificação de schema e Ruff. Endpoints GET/POST `/api/arsenal/v3` protegidos por sessão, flag `ENABLE_ARSENAL_V3=false` padrão, origin e política de escrita. O catálogo experimental é espelhado no pacote backend (comparação byte a byte na CI); preço, requisito e dono são exclusivamente do servidor. Resposta tipada inclui cinco slots, capa, posse, saldo, requisitos e prévia de bônus. Nesta etapa bônus de treino continuam V2, e V3 não deve ser ativado em produção. Contrato OpenAPI gerado automaticamente pela CI para posterior atualização do frontend.

## Frontend V3
CI de API 46186278558 aprovada: 36 testes, duas advertências de depreciação de httpx, geração OpenAPI bem-sucedida. Contrato TypeScript reproduzido diretamente do diff gerado pela CI (novo check de paridade estrito). Proxy Next.js permite somente rota exata; painel experimental no Arsenal aparece somente quando API V3 habilitada. Cinco slots, capa, sete raridades, filtros, paginação, seleção de personagem, compra/resgate/equipar/desequipar e prévia de bônus. Sem alteração das telas clássicas ou de navegação. Testes desktop/mobile com autenticação simulada, banco descartável e persistência. V3 permanece desativado em produção. Modelos V3 ainda não conectados ao painel.

## Integração 3D experimental
CI web 46186468912 aprovada (build, tipagem, lint e 2 Playwright). Visualizador Next.js sob demanda usa GLTFLoader/MeshoptDecoder, GLBs reais de corpo/face/vestimentas gerados pelo Blender e protótipos de família procedurais com cor/acabamento por item. Capa, elmo, peitoral, calça, botas e armas usam módulos selecionados; não gera 250 modelos simultâneos. Renderização sob demanda, DPR 1, controle de giro e teto de 350 mil triângulos medido incluindo geometria oculta. As 60 famílias têm mapeamento; os protótipos ainda não são modelos finais esculpidos/rigados. CI empacota apenas GLBs comprimidos validados e manifesto SHA256, gera `frontend/public/assets/avatar-v3` durante build de homologação e testa os dois personagens com estado real de API. O pacote runtime deve ser incluído no build futuro; não está publicado nem commitado como binário. Aprovação artística, rig/animacões, colisão real, desempenho em hardware e migração de bônus efetivos permanecem gates de homologação.

## Recompensas V3 e homologação
CI 46187371859: 38 testes Python, migrações 0002/0003, Ruff, contrato gerado e dois Playwright aprovados. O modo de recompensa é independente por conta, inicia legado e é reversível, sob o mesmo bloqueio por dono. Os próximos treinos usam bônus dos cinco slots apenas quando V3 está habilitado e selecionado; capas mantêm a opção clássica sem acumular bônus. Nenhuma migração de produção. O primeiro teste integrado de GLBs (46186854633) falhou no carregamento em ambos os navegadores, apesar de geometria e previews isolados aprovados. A correção permite somente compilação WebAssembly no CSP (sem unsafe-eval em produção), GPU de software nos testes e diagnóstico de erros. A nova execução deve comprovar a correção; não declarar homologação concluída antes do resultado. Hardware físico, rig, acabamento artístico e perfis gráficos ainda pendentes.

## Homologação — rig anatômico inicial
As três CIs do commit 923161a foram aprovadas (Arsenal 46187689274, Avatar 46187689267, aplicação/Android 46187689261). A fase seguinte adiciona esqueleto de 21 ossos, pesos normalizados de até quatro influências, malhas faciais e armas vinculadas aos respectivos ossos, capa com dois segmentos, e poses neutra/guarda. Os GLBs originais estáticos continuam disponíveis para auditoria; o runtime passa a usar o GLB rigado e comprimido. SkeletonUtils preserva skinning nas cópias; acessórios procedurais seguem os ossos com transformação de repouso preservada. CI verifica pesos, ossos, deformação finita, retorno à pose de repouso, orçamento e controles web. Aguardando resultado desta nova CI. Rig é protótipo, sem IK, animações temporais, física de tecido, certificação visual ou FPS físico. Não modifica a main/produção.

## Homologação — animações procedurais
Rig aprovado em fee3b0d: CI Avatar 46188509364 (8 testes), aplicação 46188509330 (201 Python, 24 Playwright, Android). Murim 279.732 e Caçador 286.336 triângulos, 21 ossos cada, 200.000 triângulos de corpo. Novo runtime acrescenta respiração cíclica, cultivo/concentração e ataque único (antecipação, golpe, recuperação), com amplitudes conservadoras, rotação de ossos a partir do repouso e equipamentos acompanhando suas vinculações. Renderização sob demanda quando parado, amostragem de pose de até aproximadamente 30 Hz durante movimento e respeito a prefers-reduced-motion. Testes de curvas, continuidade cíclica, restauração, controles e finalização de ataque no navegador. Não são clips finais de Blender, motion capture, IK, colisão ou combate de gameplay. CI nova pendente; efeitos Qi/Mana, PBR, LOD e hardware real ainda pendentes.

## Homologação — Qi e Mana
Animações aprovadas após correção em 5072df2 (Avatar 46190220027, integração 8 testes, dois previews; aplicação 46190219936, 201 Python e 26 Playwright, Android). O efeito de energia é decorativo, opt-in e não altera atributos: Qi dourado no Murim e Mana azul no Caçador, aura suave (24 partículas, 576 triângulos) ou intensa (64 partículas, 1.728 triângulos), sem bloom pesado ou texturas externas. A geometria entra no teto total de 350 mil. As partículas se movem apenas durante animações; sem movimento contínuo quando parado, respeitando movimento reduzido existente. Testes de orçamento, cores, desligamento, partículas e integração desktop/mobile. A nova CI ainda precisa aprovar o efeito. Acabamento PBR, perfis LOD e hardware físico continuam pendentes.

## Homologação — materiais PBR procedurais
Qi/Mana aprovados em 3d7ac08 (Avatar 46190953969: 10 integração + 2 previews; aplicação 46190953950: 201 Python, 28 Playwright, Android). Nova camada PBR de runtime cria mapas originais de cor, rugosidade e normal (128×128) compartilhados por seis classes: pele, cabelo, tecido, couro, metal e madeira. Mantém cores-base e metalness do GLB, não altera índices, rig ou número de triângulos. UV existente é mantido; falta de UV recebe projeção planar local em cópia da geometria. Não é UV artesanal, baking de alta resolução, textura fotorrealista ou aprovação artística. Máximo de 1.179.648 bytes de texels RGBA base por montagem (mipmaps e GPU adicionais); recursos descartados ao desmontar. Testes cobrem determinismo, espaço de cor, UV, preservação da cor e mapas reais no navegador. CI nova pendente. Próximo: LOD reais, perfis gráficos e homologação física.

## Homologação — níveis de detalhe
PBR aprovado em 7cf553b (CI Avatar 46192193033, 12 testes integração + dois previews; aplicação 46192193045, 201 Python e 30 Playwright, Android). LOD usa decimação offline de malhas rigadas com normalização de pesos, preservando malhas com morphs e componentes pequenos. Oito arquivos GLB comprimidos por dois estilos e quatro perfis, com tetos de asset 330/180/82/37 mil para reservar geometria de equipamentos/energia; manifesto verifica contagem real, skin e morphs. Alto é padrão (200 mil total), Ultra 350 mil, Médio 100 mil, Econômico 50 mil. Seleção manual e adaptação conservadora apenas durante animações cíclicas, após 45 quadros lentos, sem elevação automática. Não usa FPS do CI como evidência de hardware real. Carrega o perfil escolhido sob demanda; cache do loader pode reter modelos anteriormente visitados nesta sessão. Nova CI pendente de confirmar os limites e a qualidade dos LODs. Nenhuma publicação ou mudança de produção.

## Homologação final — auditoria de itens e pacote runtime
LOD aprovado no commit 20190ac: CI Avatar 46194096965 (14 integração + dois previews), aplicação 46194096952 (201 Python, 32 Playwright, Android). Manifesto comprimido medido: Murim Ultra 279.732/2.829.864 bytes, Alto 178.926/2.040.452, Médio 80.822/1.185.972, Econômico 35.890/748.660; Caçador Ultra 286.336/2.920.580, Alto 178.856/2.072.364, Médio 80.870/1.204.320, Econômico 35.850/768.800. Todos os níveis mantêm 21 ossos e 12 malhas faciais com morphs. Novo teste de catálogo percorre todos os 276 itens por estilo, com geometria procedural isolada, mede teto conservador de acessórios por slot e verifica eventos de descarte de geometria, materiais e texturas; não é medição de VRAM ou colisão. Outro teste usa PostgreSQL descartável, compras reais e seis slots mistos, ambos os avatares no Econômico com aura intensa, persistência, carregamento sob demanda e capturas desktop/mobile. Correção de material de madeira para bastões/cajados. Nova CI pendente.

### Gates para lançamento
- [x] CI de auditoria e conjunto misto aprovada no SHA f3a4c60; revisão visual posterior exige nova CI.
- [ ] Inspecionar capturas de frente, costas, perfil, guarda e ataque nos dois estilos; validar clipping, visores, empunhadura, capas, calças e botas.
- [ ] Hardware físico: Chrome/Edge PC e navegador móvel; registrar dispositivo/GPU, resolução, perfil, FPS mediano e p95 de tempo de quadro em 30s de respiração, consumo de memória antes/depois de cinco trocas, responsividade e ausência de perda de contexto. Não inferir FPS real do SwiftShader.
- [ ] Verificar acabamento artístico dos modelos procedurais; 60 famílias são protótipos, não 250 esculturas individuais.
- [ ] Confirmar pacote runtime de oito GLBs no build de deploy, migrações com backup e opção de retorno ao modo clássico; flag desligada até autorização.
A aprovação automatizada não substitui as etapas físicas/artísticas. Não publicar main ou Vercel nesta homologação.

## Auditoria aprovada e ajuste de encaixe visual
No commit f3a4c60, CI Avatar 46195233638 passou 17 testes de integração e 2 previews; CI aplicação 46195233603 passou 201 testes Python, 32 Playwright e Android. Auditoria de 276 itens por estilo, 552 pares item/estilo, teto adicional conservador 7.994 triângulos com aura intensa (elmo 962, peitoral 720, calça 2.048, botas 2.048, arma 488, capa 0 adicional ao GLB, aura 1.728). Por estilo, eventos de descarte confirmados para 680 geometrias, 338 materiais e 288 texturas no teste isolado; não é medição de VRAM física. Artefato web runtime 15283039560; capturas 15283940614 foram abertas e inspecionadas: screenshots de página não enquadram o corpo inteiro e há áreas aparentes de pele atravessando mangas e tórax. Aumentadas as folgas de roupa no tórax e braço, com ajustes correspondentes em ombreiras, placas, braçadeiras e costuras; capturas agora focam canvas completo em guarda, frente, perfil e costas. Isso não certifica ausência de clipping, nem resolve toda a qualidade artística; nova CI e inspeção necessárias. Main observada em 20181d09, nenhuma alteração de produção.

## Revisão visual — segunda passagem
CI bce8b7a: Avatar 46196217734 (17 integração + dois previews), aplicação 46196217763 (201 Python, 32 Playwright e Android). Capturas integrais 15283737392 inspecionadas em frente, costas, perfil e guarda dos dois estilos. Persistem interseções aparentes em ombros, pernas e botas e acabamento estilizado rudimentar. A nova máscara de pele atua apenas na cópia renderizada do corpo, mantém a malha original inteira nos GLBs, preserva skinning e triângulos nas bordas de rosto/pescoço/mãos; as roupas-base ficam sempre presentes. Ajustes de folga nas pernas e botas, ombros e lapelas. A contagem de triângulos ocultados é exposta para teste no navegador; testes de orçamento usam ainda o limite conservador de todo o asset. Não é colisão física, não garante ausência de buracos na junção e precisa de nova revisão visual após CI. Sem publicação de main, produção ou aprovação artística definitiva.

## Revisão visual — regressão de quantização
CI 1597aa4 aprovada (Avatar 46197487311, 19 integração + dois previews; aplicação 46197487410, 201 Python, 34 Playwright e Android). Entretanto, as capturas reais 15283924674 mostram regressão crítica: cabeça e mãos incompletas, principalmente no Caçador. O GLB comprimido usa KHR_mesh_quantization; POSITION normalizado não está em metros, e a transformação de desquantização pode estar nas matrizes de bind. A máscara passa a usar getVertexPosition do SkinnedMesh em repouso (deformação/bind + matrixWorld), mede vértices expostos de cabeça e mãos separadamente e retorna ao corpo integral quando a classificação é implausível. Testes de regressão incluem posições quantizadas simuladas e contagem por região nos GLBs reais dos dois estilos. As roupas e o visual ainda exigem inspeção da nova captura; a CI anterior não certificou qualidade visual. Nenhuma publicação.

## Revisão visual — identidade dos materiais
CI d66a0c3 aprovada (Avatar 46198310445, 19 integração + dois previews; aplicação 46198310442, 201 Python, 34 Playwright e Android). Capturas 15285210748 inspecionadas: rosto e mãos novamente visíveis nos dois estilos, mas a tintura anterior com 65% de mistura e a cor cinza de raridade comum tornavam as vestes pouco diferenciadas. Paleta atualizada: Murim vinho/bronze, Caçador azul aço, universal terroso; cor do item segue sua trilha mesmo quando usado por outro personagem. Menor mistura preserva acabamento e contraste dos materiais originais, couro e madeira escurecidos, metais e detalhes com tratamentos próprios, iluminação com preenchimento suave. Novos asserts de diferenciação cromática. Sem alteração de topologia ou regras de recompensa. CI e revisão visual novas pendentes; modelos continuam protótipos procedurais, não arte final individual. Hardware físico e empacotamento de produção continuam gates.

## Revisão de cores aprovada e diagnóstico local
CI 96d6e3e aprovada (Avatar 46199180665, 19 integração + dois previews; aplicação 46199180637, 201 Python, 34 Playwright e Android). Capturas desktop 15285620501 inspecionadas: ambos os corpos, mãos, cabeça e capa são visíveis; a roupa segue combinação mista, e a qualidade ainda é de protótipo estilizado. O canvas recebe largura máxima de 680px para reduzir espaço vazio no desktop. Diagnóstico opcional em detalhes, 1s de aquecimento + 30s de respiração, perfil fixo, intervalos de quadro reais, FPS mediano, p95, resolução do canvas e contadores de geometria/texturas/chamadas do renderer. Sem telemetria externa, não mede bytes de VRAM. Cancela ao perder visibilidade/contexto, mudar conjunto ou por comando do usuário; respeita movimento reduzido. Corrigida amostragem de pose após o primeiro ciclo. CI testa estatísticas, cancelamento e execução completa com SwiftShader, que não constitui validação de GPU física. Para hardware real, abrir Arsenal V3 > modelo 3D > escolher perfil e aura > Diagnóstico de desempenho > Medir 30 segundos. Anotar dispositivo/GPU/navegador, repetir perfis/estilos e alternar qualidade cinco vezes; registrar contadores, contexto e responsividade. Nova CI pendente; aprovação artística e deploy continuam separados.

## Encerramento da homologação automatizada — 28/11/2026
SHA bae4f710775c489b4227bc6fee1ad3b02541f66a: [CI Avatar](https://github.com/DNL-8/Carbon/actions/runs/46199924106) aprovada, 21 testes de integração e dois previews; [CI aplicação](https://github.com/DNL-8/Carbon/actions/runs/46199924202) aprovada, 201 testes Python (duas advertências), 36 Playwright, Android testes/build e verificações Alembic. Diagnóstico executado com renderer de software: 321 quadros, 10,9 FPS mediano, p95 157,4 ms, canvas 680×480, 91 chamadas de desenho, 84 geometrias e 103 texturas. Esses contadores não medem VRAM e os FPS não representam GPU física. Capturas da revisão anterior 96d6e3e já inspecionadas; não se afirma nova inspeção neste encerramento.

- [x] PBR procedural, LOD real, rig/morphs, quatro limites totais, seleção manual e adaptação conservadora.
- [x] Auditoria de 276 itens em cada personagem, conjunto misto, compras e persistência em banco descartável, animações e descarte de recursos em teste.
- [x] Diagnóstico local de desempenho e testes automatizados aprovados.
- [ ] Validação em PC e celular físicos, incluindo memória real, cinco trocas de qualidade e estabilidade do contexto.
- [ ] Aprovação artística humana, inspeção de clipping em movimento e acabamento das famílias; não são 250 esculturas individuais.
- [ ] Empacotamento para deploy autorizado, backup e migrações no destino, rollback e decisão de ativação. Pacote runtime de CI não equivale a publicação.

Encerrar o ciclo automático nesta etapa: os gates restantes exigem hardware, avaliação artística ou autorização de publicação. Manter a flag desligada e não alterar main, Vercel, Neon de produção, contas ou secrets. Skills externas não verificadas como disponíveis neste ambiente; evidência de testes vem dos workflows do projeto. Este registro é exclusivamente documental e referencia o SHA efetivamente testado.

## Integração à main — 28/11/2026

Autorizada pelo proprietário: fast-forward de `20181d09` para `0bbab99`, 40 commits, sem reescrever histórico. Flag V3 permanece desligada por padrão e bloqueio de deploy automático permanece versionado. Nenhuma migração de produção ou release executada. CI da main após integração ainda não confirmada nesta revisão. Gates físicos, artísticos e de publicação continuam abertos; o encerramento automático anterior permanece válido.
