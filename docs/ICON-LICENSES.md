# Créditos de ícones locais

O frontend distribui somente nove SVGs utilizados, extraídos dos componentes publicados pelo Iconify (iconify/icons-solid). Sem API/CDN em runtime, fontes externas, script de terceiros ou dependências Solid. Conversão de CSS geométrico em atributos SVG, preservando formas e opacidade e usando currentColor. Créditos também na tela Perfil. As licenças aplicam-se aos ícones, não à totalidade do Carbon.

| Coleção | Autor | Licença | Ícones |
|---|---|---|---|
| [Solar](https://icon-sets.iconify.design/solar/) | 480 Design | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | home-2-bold-duotone, widget-2-bold-duotone, settings-bold-duotone, user-bold-duotone, wallet-bold-duotone |
| [Health Icons](https://healthicons.org/how-to-use) | Health Icons contributors | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | heart-cardiogram, exercise |
| Game Icons | Lorc | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [battle-gear](https://game-icons.net/1x1/lorc/battle-gear.html), [crystal-ball](https://game-icons.net/1x1/lorc/crystal-ball.html) |

## Origem exata

- home: [solar:home-2-bold-duotone](https://github.com/iconify/icons-solid/blob/c5e2f7ab32d5ea7e5ab2b34dbf5a7dcfbc247bd2/components/h/home-2-bold-duotone.jsx).
- dashboard: [solar:widget-2-bold-duotone](https://github.com/iconify/icons-solid/blob/c5e2f7ab32d5ea7e5ab2b34dbf5a7dcfbc247bd2/components/w/widget-2-bold-duotone.jsx).
- settings: [solar:settings-bold-duotone](https://github.com/iconify/icons-solid/blob/c5e2f7ab32d5ea7e5ab2b34dbf5a7dcfbc247bd2/components/s/settings-bold-duotone.jsx).
- profile: [solar:user-bold-duotone](https://github.com/iconify/icons-solid/blob/c5e2f7ab32d5ea7e5ab2b34dbf5a7dcfbc247bd2/components/u/user-bold-duotone.jsx).
- ledger: [solar:wallet-bold-duotone](https://github.com/iconify/icons-solid/blob/c5e2f7ab32d5ea7e5ab2b34dbf5a7dcfbc247bd2/components/w/wallet-bold-duotone.jsx).
- health: [healthicons:heart-cardiogram](https://github.com/iconify/icons-solid/blob/cac8089123d8ffa86f62a70b8468f05489c24e3b/components/h/heart-cardiogram.jsx) ([geometria CSS](https://github.com/iconify/icons-solid/blob/cac8089123d8ffa86f62a70b8468f05489c24e3b/css/p/pj_2eeb-k.css)).
- training: [healthicons:exercise](https://github.com/iconify/icons-solid/blob/cac8089123d8ffa86f62a70b8468f05489c24e3b/components/e/exercise.jsx) ([geometria CSS](https://github.com/iconify/icons-solid/blob/cac8089123d8ffa86f62a70b8468f05489c24e3b/css/g/g1aovy3pz.css)).
- arsenal: [game-icons:battle-gear](https://github.com/iconify/icons-solid/blob/808744b4c221185965887ab309a89d25ff14ec78/components/b/battle-gear.jsx) ([geometria CSS](https://github.com/iconify/icons-solid/blob/808744b4c221185965887ab309a89d25ff14ec78/css/s/s6c1dbcal.css)).
- oracle: [game-icons:crystal-ball](https://github.com/iconify/icons-solid/blob/808744b4c221185965887ab309a89d25ff14ec78/components/c/crystal-ball.jsx) ([geometria CSS](https://github.com/iconify/icons-solid/blob/808744b4c221185965887ab309a89d25ff14ec78/css/a/aq8chwoze.css)).

Conversão para JSX local em frontend/components/ui/app-icon.tsx. Não substituir atribuições nem redistribuir coleções completas sem revisar suas licenças.

A licença upstream de Health Icons distingue os SVGs (CC0 1.0) do código do site (MIT): https://github.com/resolvetosavelives/healthicons/blob/main/LICENSE. A atribuição inclui também Resolve to Save Lives. O ícone de configurações é reutilizado nos painéis Arsenal clássico e V3.
