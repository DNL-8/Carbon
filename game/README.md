# Carbon Game — Godot

Laboratório isolado do RPG 3D pessoal, single-player, de navegador, inspirado na experiência do Hordes.io, com identidade própria Murim/Caçador. Somente um jogador humano; multiplayer fora do escopo. Fase atual: fundação da stack, não desenvolvimento de gameplay.

[Stack oficial e decisões técnicas](STACK.md).

## Abrir

1. Instale [Godot 4.6.3 stable](https://godotengine.org/download/archive/4.6.3-stable/) padrão, sem .NET.
2. Importe game/project.godot no editor. Instale os export templates da mesma versão em Editor > Manage Export Templates.
3. F5 executa a arena. Setas movimentam a cápsula; Murim e Caçador V2 são prévias, não personagens jogáveis.

## Validação local

A partir da raiz do repositório, com Godot no PATH:

```sh
godot --headless --path game --editor --import
godot --headless --path game --script res://tests/smoke.gd
```

## Exportação Web

Preset Web versionado, renderizador Compatibility, WebAssembly, sem threads. Crie game/build/web antes de exportar:

```sh
mkdir -p game/build/web
godot --headless --path game --export-release Web build/web/index.html
python3 -m http.server 38180 --bind 127.0.0.1 --directory game/build/web
```

No PowerShell, use New-Item -ItemType Directory -Force game/build/web e python em vez de python3 quando necessário. Abra http://127.0.0.1:38180/index.html. Não use file://. Para testar via Playwright, instale as dependências congeladas em frontend (bun install --frozen-lockfile; bunx playwright install chromium), volte à raiz e execute node game/tests/web-smoke.mjs com o servidor local ativo.

## CI exclusiva

Game CI · Godot Web importa e valida a arena, gera export Web, testa Chromium desktop e viewport mobile, guarda relatórios/capturas e pacote Web como artefatos por sete dias. Não publica automaticamente. Os resultados devem ser confirmados na execução do SHA correspondente; configuração não significa aprovação.

## Escopo e salvamento futuro

Jogo local-first; salvamento local e backup exportável planejados, ainda não implementados. Backend fitness opcional para sincronização de progresso autorizada. Nenhum servidor de jogo dedicado, PvP, ranking ou troca entre jogadores. Se hospedado online, exigir controle de acesso antes de publicar. Os GLBs definitivos serão fornecidos depois pelo responsável.

## Segurança

O projeto continua offline. Os dois GLBs V2 são cópias dos blobs existentes no frontend. Não há V3 integrado, API conectada, progresso real; multiplayer não será desenvolvido. Não conectar ao Neon diretamente nem alterar IDs do Arsenal. Não modificar o aplicativo fitness, o banco ou a produção. Sem novas dependências do app.

Próximos gates: aprovar CI e export, testar navegador físico e registrar orçamento gráfico antes de evoluir jogabilidade.
