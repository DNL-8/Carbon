# Carbon Game — Godot

Protótipo isolado do RPG 3D, inspirado na experiência de jogos de navegador como Hordes.io, com identidade própria Murim/Caçador. Não modifica o aplicativo de saúde, a API, o banco ou a produção.

## Abrir e executar

1. Instale Godot 4 (edição padrão, sem .NET; projeto configurado para 4.3 ou superior).
2. No gerenciador de projetos, importe `game/project.godot`.
3. Execute com F6 (cena aberta) ou F5 (cena principal). A arena contém o jogador de teste e os dois modelos V2 para inspeção. Use as setas para deslocar a cápsula; câmera fixa em perspectiva. Os modelos ainda não são personagens jogáveis.

Via terminal, a partir da raiz do repositório, com Godot no PATH:

```sh
godot --headless --path game --editor --import
godot --headless --path game --quit-after 120
godot --path game --editor
```

Esses comandos são instruções de validação, não resultados já executados. O projeto não foi executado neste ambiente.

## Estrutura

- `scenes/`: arena de teste, futuros mapas Murim/Caçador e cidade.
- `characters/`: controlador de movimento, futuros rigs e cenas de personagens.
- `assets/`: cópias de trabalho dos GLB V2 e futuras texturas, mapas e áudios.
- `equipment/`, `combat/`, `enemies/`: encaixes, habilidades e NPCs futuros.
- `ui/`, `api/`, `multiplayer/`, `tests/`: módulos reservados; ainda sem implementação.

## Web primeiro

Renderizador Compatibility (WebGL 2), GDScript, exportação Web sem threads inicialmente. Instale os templates da mesma versão do editor e crie um preset Web no editor. Exporte para `build/web/index.html` (fora do Git). Teste em servidor HTTP local, não via file://. A hospedagem estática e integração ao Carbon exigem validação de tamanho, MIME WASM, cache, autenticação e desempenho. Sem publicação automática. Controles de toque e exportação Android/Windows ficam para etapas posteriores.

## Personagens e segurança

Os GLBs V2 em `assets/characters/v2/` são cópias de blobs já presentes em `../frontend/public/assets/avatar-v2/`. Os originais permanecem intactos; sincronizar somente mediante revisão de hashes e licenças. V3 recente não está incluído. Validar escala, rig, animações, materiais, sockets, clipping e LOD no Godot antes de utilizar modelos em combate. Não alterar IDs do Arsenal nem ativar V3.

O protótipo é offline, sem autenticação ou progresso real. Integração futura deve usar a API FastAPI autorizada, nunca conexão direta ao Neon ou acesso a dados de saúde desnecessários. Recompensas e posse permanecem autoritativas no servidor. Multiplayer persistente é etapa separada.

## Próximos gates

- Importação real dos dois GLBs e smoke test da arena.
- Personagem jogável com rig, animação, câmera e controles touch.
- Orçamento gráfico e exportação Web; testar desktop e celular físico.
- Integração de inventário e progressão em ambiente isolado, depois CI e revisão.

Sem alteração de workflows existentes, deploy, migrações de banco ou integração à main.
