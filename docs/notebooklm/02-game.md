# Carbon — Game

Data de referência: 30/11/2026. Este documento é um recorte documental, não um relatório de produção em tempo real. Diferencie código versionado, testes comprovados, proposta e pendência. Não deduza que uma branch experimental esteja publicada. Não inclua credenciais, registros de saúde ou dados de contas reais.

## Visão e limites
RPG 3D pessoal single-player de navegador inspirado na experiência de Hordes.io, com identidade própria Murim/Caçador. Laboratório em feature/carbon-game-godot, revisão 2588b3b1948126ecd99f6aa962ff6be65d368f13. Somente fundação tecnológica; não implementar combate, mundo aberto ou integração real de saúde nesta fase. Multiplayer, PvP, rankings, troca entre jogadores e servidores em tempo real foram excluídos do escopo. Modelos definitivos serão fornecidos posteriormente pelo responsável.

## Stack decidida
| Camada | Tecnologia |
|---|---|
| Engine | Godot 4.6.3 stable padrão, sem .NET |
| Linguagem | GDScript; sem Rust, C# ou C++ adicional inicialmente |
| Render | Compatibility / WebGL 2 |
| Exportação | WebAssembly + HTML/JS/PCK, sem threads e sem GDExtension |
| Arte | Blender, GLB/glTF e PBR; AccuRIG/Rigify se necessário |
| Backend opcional futuro | FastAPI/Python existente; SQLAlchemy/Alembic e Neon para sincronização autorizada |
| Login futuro | Authlib somente para integração ou acesso online privado |
| CI | GitHub Actions, SHA-256 dos downloads oficiais, cache de templates |
| Testes | Godot headless, Playwright/Chromium |
| Hospedagem futura | Vercel estático separado, sem deploy nesta fase |

## Árvore funcional
- game/project.godot: configuração e cena inicial.
- game/export_presets.cfg: preset Web.
- game/scenes/arena/: piso, luz, câmera fixa, cápsula móvel e duas prévias V2.
- game/characters/player.gd: setas, velocidade, gravidade, move_and_slide.
- game/assets/: cópias GLB V2 para teste, não os modelos finais.
- game/tests/: smoke nativo e navegador.
- game/api/, combat/, enemies/, equipment/, ui/: reservados; multiplayer/ é uma pasta vazia histórica, não será desenvolvida.
- game/build/: gerado e ignorado no Git.

## Evidência e pendências
A [primeira CI](https://github.com/DNL-8/Carbon/actions/runs/46512770666) comprovou instalação oficial, importação dos dois GLBs, carga de cena, colisão e movimento (CARBON_NATIVE_SMOKE_OK). Exportação falhou por ausência do template debug. A [segunda CI](https://github.com/DNL-8/Carbon/actions/runs/46513104736) também aprovou importação e smoke nativo, mas voltou a falhar na etapa de exportação. Logo a exportação e os testes Chromium ainda NÃO estão aprovados neste recorte. Os sete workflows do aplicativo no SHA 2588b3b foram aprovados, o que não certifica o jogo Web.

Próximo gate: diagnosticar o erro de exportação remanescente, validar arquivos HTML/JS/WASM/PCK, inicialização no navegador, tamanho, MIME e erros. Depois validar GPU física e Safari/iOS/Android. SwiftShader não é benchmark de celular. O jogo simula o mundo localmente; recompensas que afetem o fitness continuam autoritativas no servidor. Nenhuma conexão direta do cliente com Neon. Não contratar infraestrutura adicional nesta fase.

## Escopo single-player — decisão de 30/11/2026

O Carbon Game é um RPG pessoal para um único jogador (o responsável pelo projeto). O aplicativo fitness mantém seu próprio escopo, distinto do jogo. Multiplayer, PvP, rankings e trocas entre jogadores, servidores dedicados, contas de outros jogadores e infraestrutura em tempo real estão fora do escopo. Facções, guildas, comércio e companheiros podem existir como NPCs na ficção, sem outros jogadores humanos.

A arquitetura proposta é local-first: Godot executa simulação, combate e mundo no cliente. Na futura etapa de persistência, usar arquivo versionado em user://, persistência Web via IndexedDB quando disponível, salvamento automático e exportação/importação de backup; validar restauração, armazenamento indisponível e perda por limpeza de dados do navegador. Nada disso foi implementado ainda. FastAPI/Authlib/Neon são opcionais para sincronização entre dispositivos e integração autorizada com XP/Qi do fitness; não são pré-requisitos para jogar. Não confiar no save local para conceder recompensas ou alterar inventário compartilhado no backend fitness. Não enviar dados de saúde brutos ao jogo. Hospedagem estática futura não equivale a acesso privado: caso seja online, definir e testar restrição de acesso antes de publicar. Nenhum serviço adicional contratado.

Prioridade atual: finalizar fundação Godot e validação Web, mantendo os GLBs V2 apenas como amostras de teste. Modelos definitivos serão entregues depois. Jogabilidade, salvamento e integração permanecem etapas futuras.

## Fontes
- [Stack](https://github.com/DNL-8/Carbon/blob/e08c96fa51c27554e0ca7cf8aae2c2abd540a705/game/STACK.md)
- [README do jogo](https://github.com/DNL-8/Carbon/blob/e08c96fa51c27554e0ca7cf8aae2c2abd540a705/game/README.md)
- [Preset](https://github.com/DNL-8/Carbon/blob/2588b3b1948126ecd99f6aa962ff6be65d368f13/game/export_presets.cfg)
- [CI](https://github.com/DNL-8/Carbon/blob/2588b3b1948126ecd99f6aa962ff6be65d368f13/.github/workflows/game-ci.yml)
- [Configuração Godot](https://github.com/DNL-8/Carbon/blob/2588b3b1948126ecd99f6aa962ff6be65d368f13/game/project.godot)
- [Documentação oficial de exportação Web](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)

## Perguntas para o notebook
- Qual é o caminho crítico para validar a stack sem gameplay?
- Que componentes existem de verdade e quais são apenas pastas reservadas?
- Quais testes faltam antes de um build Web ser candidato a publicação?
