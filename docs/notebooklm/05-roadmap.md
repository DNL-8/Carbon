# Carbon — Roadmap e registro de decisões

Data de referência: 30/11/2026. Este documento é um recorte documental, não um relatório de produção em tempo real. Diferencie código versionado, testes comprovados, proposta e pendência. Não deduza que uma branch experimental esteja publicada. Não inclua credenciais, registros de saúde ou dados de contas reais.

## Baselines verificáveis
| Linha | Revisão | Situação |
|---|---|---|
| main fitness | 6868fa888994d982fafc269107866792883bc3db | Código base; revisão implantada precisa ser conferida separadamente |
| Godot | 2588b3b1948126ecd99f6aa962ff6be65d368f13 | Fundação; importação e smoke nativo aprovados; exportação Web falhou na CI 46513104736 |
| AccuRIG | 377b8e09ea907db439a19424c71a8845462c6c7e | PR #42 aberto, CI do PR 8/8 aprovada; V3 não substituiu V2 |

## Decisões do responsável
Priorizar baixo custo, manutenção simples e desenvolvimento online. O aplicativo fitness mantém seu público inicial de dez usuários; o jogo é pessoal, para um único jogador humano. Multiplayer, PvP, rankings, comércio entre jogadores e servidores dedicados estão fora do escopo. Manter app Next.js/React/FastAPI/Neon/Kotlin. Game isolado com Godot/GDScript e WebAssembly sem threads; Python no backend futuro. Sem Rust inicial. Usuário adiou substituição V2 pelo V3 e enviará os GLBs definitivos do jogo depois. Não realizar deploy automático, alteração de banco nem merge não autorizado. Narrativa Ruptura dos Reinos é proposta criativa, ainda não aprovada como cânone.

Atualização de escopo: [documentação single-player](https://github.com/DNL-8/Carbon/blob/e08c96fa51c27554e0ca7cf8aae2c2abd540a705/game/STACK.md). A revisão Godot listada acima continua sendo a evidência de execução; a atualização documental não representa novo teste.

## Prioridades propostas e gates
| Prioridade | Trabalho | Critério de saída |
|---|---|---|
| P0 | Fundação Godot | Diagnosticar exportação Web; smoke nativo e Chromium, artefato íntegro, logs e medidas de tamanho |
| P0 | Segurança fitness | CI por SHA, backup real restaurável, homologação de conta/provedor e autorização para publicar |
| P1 | Documentação e lore | Fontes versionadas, decisões aprovadas, nomenclatura consistente; não implementar gameplay antes da fundação |
| P1 | GLBs definitivos | Recebimento autorizado, licenças, hashes, importação Godot, rig/LOD/materiais e teste físico |
| P2 | Protótipo jogável futuro | Controle, câmera, animação e acessibilidade de input |
| P2 | Combate/mapas/arsenal futuro | Escopo mínimo, desempenho medido, regras revisadas |
| P2 | Salvamento pessoal | Save versionado local, autosave, restauração e exportação/importação de backup; persistência Web validada |
| P2 | Integração opcional | API autorizada, isolamento de dados e testes de economia; sincronização apenas se necessária |
| P3 | Hospedagem pessoal opcional | Build estático, controle de acesso verificado, limites de custo e autorização |

## Procedimento de retomada
Conferir HEAD de cada branch e workflow correspondente; atualizar este documento com revisão e data. Uma execução em andamento não é aprovada. Uma CI de fitness verde não certifica exportação Godot. Não usar dados de saúde reais nos testes. Ao concluir etapa, registrar arquivos, testes e limitações. Antes de alteração de produção seguir publicação segura e backup/rollback. Se o requisito mudou, registrar decisão, não inferir consentimento.

## Fontes
- [Roadmap histórico](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/docs/ROADMAP-MIGRACAO.md)
- [CI](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/docs/ci.md) e [homologação](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/docs/homologacao.md)
- [Publicação segura](https://github.com/DNL-8/Carbon/blob/6868fa888994d982fafc269107866792883bc3db/docs/publicacao-segura.md)
- [Game stack](https://github.com/DNL-8/Carbon/blob/e08c96fa51c27554e0ca7cf8aae2c2abd540a705/game/STACK.md)
- [Game CI](https://github.com/DNL-8/Carbon/actions/runs/46513104736)
- [Avatar AccuRIG](https://github.com/DNL-8/Carbon/blob/377b8e09ea907db439a19424c71a8845462c6c7e/docs/AVATAR-ACCURIG-RUNTIME.md)
- [PR #42](https://github.com/DNL-8/Carbon/pull/42)

## Perguntas para o notebook
- Gere checklist P0/P1/P2/P3 com evidência, bloqueio e próximo passo, sem estimar prazos sem dados.
- Identifique decisões contraditórias ou históricas e indique as revisões de origem.
- Faça um mapa mental do plano de trabalho, destacando dependências e gates.
