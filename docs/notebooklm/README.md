# Carbon — pacote de fontes para NotebookLM

Cinco cadernos independentes; Carbon Game pessoal, single-player, para um único jogador. O app fitness tem escopo separado; atualização documental de 30/11/2026. Baixe o arquivo Markdown de cada assunto e envie como fonte no [NotebookLM](https://notebooklm.google.com/). A importação é manual; este pacote não cria notebooks, não sincroniza com a conta Google e não muda nenhuma configuração de produção. A branch docs/notebooklm-carbon contém apenas documentação nova.

| Notebook | Arquivo | Escopo |
|---|---|---|
| Carbon — Arquitetura | [01-arquitetura.md](01-arquitetura.md) | Fitness, backend, segurança, banco e infra |
| Carbon — Game | [02-game.md](02-game.md) | Fundação Godot e gates Web |
| Carbon — Lore | [03-lore.md](03-lore.md) | Proposta narrativa não aprovada |
| Carbon — 3D | [04-3d.md](04-3d.md) | Avatar, GLB, LOD, equipamentos e testes |
| Carbon — Roadmap | [05-roadmap.md](05-roadmap.md) | Decisões, prioridades, pendências e gates |

## Importação
1. Abra NotebookLM e crie cada notebook com o título correspondente.
2. Baixe o Markdown na página do GitHub usando Download raw file e escolha Adicionar fontes > Upload. Se o aplicativo móvel não oferecer essa opção, use a versão web no computador ou copie o texto como fonte.
3. Inclua fontes originais adicionais pelos links de revisão citados, quando desejar detalhes; um link citado no Markdown não significa que seu conteúdo integral já foi importado. Não envie dumps, credenciais, logs com dados pessoais nem GLBs privados.
4. Atualize as fontes quando houver novos commits; arquivos enviados são snapshots. Não assumir sincronização automática do GitHub.

## Instrução sugerida para todos os notebooks
Responda em português brasileiro, cite as fontes e diferencie informação confirmada, teste sintético, teste físico, decisão do responsável, proposta e pendência. Use SHA e data. Se houver conflito entre documentos, indique a divergência sem inventar resolução; se não houver evidência, diga o que falta. Não confunda código em branch com produção. Não autorize mudanças de banco, deploy ou merge; recomende gates e passos verificáveis. Não inclua dados pessoais ou segredos. Na lore, marque elementos criativos como propostas até aprovação. Não proponha multiplayer, PvP, rankings ou servidores dedicados; prefira salvamento local e integração opcional.

Ajuda oficial: https://support.google.com/gemininotebook/answer/16215270?hl=pt-pt
