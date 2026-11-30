# Carbon — Game

Data de referência: 30/11/2026. Este documento é um recorte documental, não um relatório de produção em tempo real. Diferencie código versionado, testes comprovados, proposta e pendência. Não deduza que uma branch experimental esteja publicada. Não inclua credenciais, registros de saúde ou dados de contas reais.

## Visão e limites
RPG 3D de navegador inspirado na experiência de Hordes.io, com identidade própria Murim/Caçador. Laboratório em feature/carbon-game-godot, revisão 2588b3b1948126ecd99f6aa962ff6be65d368f13. Somente fundação tecnológica; não implementar combate, mundo aberto, multiplayer ou integração real de saúde nesta fase. Modelos definitivos serão fornecidos posteriormente pelo responsável.

## Stack decidida
| Camada | Tecnologia |
|---|---|
| Engine | Godot 4.6.3 stable padrão, sem .NET |
| Linguagem | GDScript; sem Rust, C# ou C++ adicional inicialmente |
| Render | Compatibility / WebGL 2 |
| Exportação | WebAssembly + HTML/JS/PCK, sem threads e sem GDExtension |
| Arte | Blender, GLB/glTF e PBR; AccuRIG/Rigify se necessário |
| Servidor futuro | FastAPI/Python existente; SQLAlchemy/Alembic e Neon |
| Login futuro | Authlib; protocolo de sessão do jogo a definir |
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
- game/api/, combat/, enemies/, equipment/, multiplayer/, ui/: reservados.
- game/build/: gerado e ignorado no Git.

## Evidência e pendências
A [primeira CI](https://github.com/DNL-8/Carbon/actions/runs/46512770666) comprovou instalação oficial, importação dos dois GLBs, carga de cena, colisão e movimento (CARBON_NATIVE_SMOKE_OK). Exportação falhou por ausência do template debug. A [segunda CI](https://github.com/DNL-8/Carbon/actions/runs/46513104736) também aprovou importação e smoke nativo, mas voltou a falhar na etapa de exportação. Logo a exportação e os testes Chromium ainda NÃO estão aprovados neste recorte. Os sete workflows do aplicativo no SHA 2588b3b foram aprovados, o que não certifica o jogo Web.

Próximo gate: diagnosticar o erro de exportação remanescente, validar arquivos HTML/JS/WASM/PCK, inicialização no navegador, tamanho, MIME e erros. Depois validar GPU física e Safari/iOS/Android. SwiftShader não é benchmark de celular. Não assumir que FastAPI REST já oferece multiplayer em tempo real. Recompensas e posse serão autoritativas no servidor; nenhuma conexão direta do cliente com Neon. Não contratar infraestrutura adicional nesta fase.

## Fontes
- [Stack](https://github.com/DNL-8/Carbon/blob/2588b3b1948126ecd99f6aa962ff6be65d368f13/game/STACK.md)
- [README do jogo](https://github.com/DNL-8/Carbon/blob/2588b3b1948126ecd99f6aa962ff6be65d368f13/game/README.md)
- [Preset](https://github.com/DNL-8/Carbon/blob/2588b3b1948126ecd99f6aa962ff6be65d368f13/game/export_presets.cfg)
- [CI](https://github.com/DNL-8/Carbon/blob/2588b3b1948126ecd99f6aa962ff6be65d368f13/.github/workflows/game-ci.yml)
- [Configuração Godot](https://github.com/DNL-8/Carbon/blob/2588b3b1948126ecd99f6aa962ff6be65d368f13/game/project.godot)
- [Documentação oficial de exportação Web](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)

## Perguntas para o notebook
- Qual é o caminho crítico para validar a stack sem gameplay?
- Que componentes existem de verdade e quais são apenas pastas reservadas?
- Quais testes faltam antes de um build Web ser candidato a publicação?
