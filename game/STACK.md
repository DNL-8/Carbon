# Fundação tecnológica — Carbon Game

Decisão de 30/11/2026: projeto Godot independente do aplicativo fitness, dentro de game/. Fase atual: somente fundação, sem desenvolver combate, mapas novos, multiplayer ou integração de dados.

| Camada | Padrão |
|---|---|
| Editor/engine | Godot 4.6.3 stable padrão (sem .NET) |
| Linguagem cliente | GDScript |
| Renderização | GL Compatibility / WebGL 2 |
| Exportação | WebAssembly, HTML/JS/PCK, single-thread, sem GDExtension |
| Arte | Blender, GLB/glTF, PBR; AccuRIG/Rigify conforme necessidade |
| Backend futuro | FastAPI/Python existente; somente endpoints autorizados |
| Persistência futura | PostgreSQL/Neon e SQLAlchemy/Alembic existentes |
| Autenticação futura | Authlib e sessões do Carbon; protocolo a definir |
| CI | GitHub Actions, editor/template oficiais com SHA-256 fixo |
| Testes | Godot headless e Playwright/Chromium (tooling do lockfile existente) |
| Hospedagem futura | Vercel estático, projeto separado, sem deploy nesta fase |

Godot fixado em uma versão estável conhecida, não necessariamente a mais recente. [Downloads oficiais](https://godotengine.org/download/archive/4.6.3-stable/). [Exportação web](https://docs.godotengine.org/pt-br/4.x/tutorials/export/exporting_for_web.html).

A engine e GDScript não dependem de Rust, C# ou C++ adicionais. Python não roda a renderização do cliente: é o backend existente e pode servir ferramentas offline. Não abrir conexão direta ao banco no navegador; não exportar segredos nem dados de saúde. Futuro multiplayer deve definir protocolo compatível com navegador e autoridade no servidor; não assumir que a API REST existente já é um servidor de jogo em tempo real.

## Organização e limites

- project.godot e export_presets.cfg: configuração reproduzível.
- scenes/arena/: cena mínima para smoke test, sem evolução de gameplay.
- assets/: V2 já existentes; V3 somente após homologação, direitos e pacote próprio.
- tests/: teste de importação, colisão, movimento e inicialização Web.
- build/: gerado, ignorado no Git.
- .github/workflows/game-ci.yml: CI dedicada, sem publicação automática.

A instalação de browser reutiliza o Playwright travado pelo lockfile do frontend, sem mudar seu código ou dependências. O primeiro download de templates oficiais é grande (~1,26 GB); cache guarda apenas editor e template Web necessário. Artefatos retidos sete dias. Custos dependem das cotas do GitHub/Vercel; nenhuma infraestrutura paga configurada.

Gates: CI verde, artefato Web com WASM/PCK íntegros, smoke desktop e viewport mobile; posteriormente GPU física, Safari/iOS e Android reais, tamanho de download e desempenho. CI com SwiftShader não certifica FPS físico. Nenhum deploy, migração ou merge nesta fase.
