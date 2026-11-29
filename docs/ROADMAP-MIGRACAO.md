# Roadmap de migração Carbon v1.0

Base: `00060a434a4425289dbab67f80eca9c5d9edd1f7`. Branch: `feature/shadcn-migration`. Público: 10 usuários.

## Checkpoint inicial

- [x] Branch criada e HEAD conferido.
- [x] Manifesto frontend inspecionado: MUI 7, Emotion e MUI X Charts 8 ainda presentes; Next, React, TypeScript, TanStack Query, Zod, React Hook Form e Three.js preservados.
- [ ] Inventário completo de páginas, imports e tokens; revisar AGENTS.md, README e DESIGN.md.
- [ ] Configurar Tailwind, shadcn/ui, Radix e gerar bun.lock com Bun real; manter MUI durante transição.
- [ ] Migrar componentes e páginas, Recharts, Sonner e Motion; validar acessibilidade, CSP e regressões antes de remover dependências antigas.
- [ ] Ícones locais Solar Bold Duotone, Health Icons e Game Icons via Iconify; licenças e atribuições.
- [ ] Wger, Free Exercise DB, Open Food Facts, Open-Meteo, OpenAQ; reaproveitar Strava, Gemini e Health Connect; validar limites e privacidade.
- [ ] Calistenia: árvore, ranks F–S, séries, isometria, recordes, missões, XP/Qi idempotentes.
- [ ] Avatar/Arsenal V3: preservar IDs, economia e fallback; validar rig, encaixes, GLB, LOD e hardware; flag de produção desligada até homologação.
- [ ] Saúde e nutrição: sem humor, ciclo menstrual ou pontuação do sono.
- [ ] CI por SHA: frontend/backend/Android, Arsenal/Avatar, CodeQL, auditorias, k6 10/20, backup e rollback em ambiente descartável.
- [ ] Homologação final e preparação da release; sem deploy automático ou alterações de produção.

## Evidências e retomada

Consulta de workflows do SHA base não retornou execuções; não há aprovação comprovada para este SHA. Nenhum teste novo foi executado. Próximo passo: inventário de imports e preparação de dependências em ambiente com Bun e checkout real. Não fabricar lockfile. Verificar CI antes de commits dependentes e usar expected_sha quando disponível. Registrar SHA, arquivos, testes e links a cada incremento. Skills visuais condicionadas à disponibilidade. Não modificar secrets, Neon real ou proteção de branches.
