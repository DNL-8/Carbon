# Carbon Game V8 — publicação Web

Versão jogável publicada no projeto Vercel separado `carbon-game`, com autenticação Vercel ativada.

- URL: https://carbon-game-deft8.vercel.app
- Código do deploy confirmado: commit 5230f3b8038ecb62bb3a604946fc3c5a60e0db9e
- Godot 4.7.2 stable, Compatibility, Web sem threads, exportação desktop.
- Cena inicial: `res://scenes/arena/skill_world_v8.tscn`.
- Exportação Web requer os templates debug e release. O preset desativa compressão VRAM mobile para reproduzir a configuração publicada.

Em Linux, a partir da raiz do Git, execute `bash game/deploy/build-web.sh`. O script usa o snapshot Git HEAD e grava a exportação em `game/build/web`. Requer Git, curl, unzip, tar e sha256sum. Não inclui credenciais, não faz deploy e não executa testes de gameplay.

O projeto Vercel atualmente usa um build separado que busca o SHA publicado; não há sincronização automática da main com o jogo hospedado. Não remover a proteção de acesso nem usar o projeto do aplicativo de saúde.

A exportação publicada e os arquivos HTTP foram validados; uma partida completa no navegador ainda não foi validada. O script versionado deriva do build publicado, mas não foi executado novamente nesta alteração.
