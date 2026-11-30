# Fundação tecnológica — Carbon Game

Decisão de 30/11/2026: projeto Godot pessoal, single-player, independente do aplicativo fitness, dentro de game/. Fase atual: somente fundação, sem desenvolver combate, mapas novos ou integração de dados. Multiplayer está fora do escopo.

| Camada | Padrão |
|---|---|
| Editor/engine | Godot 4.6.3 stable padrão (sem .NET) |
| Linguagem cliente | GDScript |
| Renderização | GL Compatibility / WebGL 2 |
| Exportação | WebAssembly, HTML/JS/PCK, single-thread, sem GDExtension |
| Arte | Blender, GLB/glTF, PBR; AccuRIG/Rigify conforme necessidade |
| Backend opcional futuro | FastAPI/Python existente; apenas sincronização e integração autorizadas |
| Persistência futura | Local-first (user://); PostgreSQL/Neon opcional para sincronização |
| Autenticação futura | Desnecessária para jogo local; Authlib se houver acesso online privado ou integração |
| CI | GitHub Actions, editor/template oficiais com SHA-256 fixo |
| Testes | Godot headless e Playwright/Chromium (tooling do lockfile existente) |
| Hospedagem futura | Vercel estático, projeto separado, sem deploy nesta fase |

Godot fixado em uma versão estável conhecida, não necessariamente a mais recente. [Downloads oficiais](https://godotengine.org/download/archive/4.6.3-stable/). [Exportação web](https://docs.godotengine.org/pt-br/4.x/tutorials/export/exporting_for_web.html).

A engine e GDScript não dependem de Rust, C# ou C++ adicionais. Python não roda a renderização do cliente: é o backend existente e pode servir ferramentas offline. Não abrir conexão direta ao banco no navegador; não exportar segredos nem dados de saúde. Não haverá servidor multiplayer nem protocolo de jogo em tempo real.

## Escopo single-player — decisão de 30/11/2026

O Carbon Game é um RPG pessoal para um único jogador (o responsável pelo projeto). O aplicativo fitness mantém seu próprio escopo, distinto do jogo. Multiplayer, PvP, rankings e trocas entre jogadores, servidores dedicados, contas de outros jogadores e infraestrutura em tempo real estão fora do escopo. Facções, guildas, comércio e companheiros podem existir como NPCs na ficção, sem outros jogadores humanos.

A arquitetura proposta é local-first: Godot executa simulação, combate e mundo no cliente. Na futura etapa de persistência, usar arquivo versionado em user://, persistência Web via IndexedDB quando disponível, salvamento automático e exportação/importação de backup; validar restauração, armazenamento indisponível e perda por limpeza de dados do navegador. Nada disso foi implementado ainda. FastAPI/Authlib/Neon são opcionais para sincronização entre dispositivos e integração autorizada com XP/Qi do fitness; não são pré-requisitos para jogar. Não confiar no save local para conceder recompensas ou alterar inventário compartilhado no backend fitness. Não enviar dados de saúde brutos ao jogo. Hospedagem estática futura não equivale a acesso privado: caso seja online, definir e testar restrição de acesso antes de publicar. Nenhum serviço adicional contratado.

Prioridade atual: finalizar fundação Godot e validação Web, mantendo os GLBs V2 apenas como amostras de teste. Modelos definitivos serão entregues depois. Jogabilidade, salvamento e integração permanecem etapas futuras.

## Organização e limites

- project.godot e export_presets.cfg: configuração reproduzível.
- scenes/arena/: cena mínima para smoke test, sem evolução de gameplay.
- assets/: V2 já existentes; V3 somente após homologação, direitos e pacote próprio.
- tests/: teste de importação, colisão, movimento e inicialização Web.
- build/: gerado, ignorado no Git.
- .github/workflows/game-ci.yml: CI dedicada, sem publicação automática.

A instalação de browser reutiliza o Playwright travado pelo lockfile do frontend, sem mudar seu código ou dependências. O primeiro download de templates oficiais é grande (~1,26 GB); cache guarda apenas editor e template Web necessário. Artefatos retidos sete dias. Custos dependem das cotas do GitHub/Vercel; nenhuma infraestrutura paga configurada.

Gates: CI verde, artefato Web com WASM/PCK íntegros, smoke desktop e viewport mobile; posteriormente GPU física, Safari/iOS e Android reais, tamanho de download e desempenho. CI com SwiftShader não certifica FPS físico. Nenhum deploy, migração ou merge nesta fase.
