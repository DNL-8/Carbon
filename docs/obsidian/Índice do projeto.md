# Índice do projeto

Gerado a partir do índice do Git e do contrato web. [[Mapa mental - Murim.canvas|Voltar ao mapa]]

## Rotas HTTP

Fonte: `frontend/lib/api.generated.ts`.

- `DELETE /api/saude/peso`
- `DELETE /api/treinos/personalizados/{id}`
- `GET /api/arsenal`
- `GET /api/arsenal/conjuntos`
- `GET /api/arsenal/v3`
- `GET /api/catalogo`
- `GET /api/conquistas`
- `GET /api/conta`
- `GET /api/estado`
- `GET /api/extrato`
- `GET /api/health`
- `GET /api/heroi`
- `GET /api/missao`
- `GET /api/mobile/config`
- `GET /api/painel`
- `GET /api/progresso`
- `GET /api/ready`
- `GET /api/saude/health-connect`
- `GET /api/saude/resumo`
- `GET /api/strava/callback`
- `GET /api/strava/config`
- `GET /api/strava/status`
- `GET /api/treinos/historico`
- `GET /api/treinos/personalizados`
- `GET /api/votos`
- `POST /api/arsenal`
- `POST /api/arsenal/conjuntos`
- `POST /api/arsenal/v3`
- `POST /api/arsenal/v3/mode`
- `POST /api/missao`
- `POST /api/oracle/ask`
- `POST /api/saude/health-connect`
- `POST /api/saude/importar`
- `POST /api/strava/auth-url`
- `POST /api/strava/disconnect`
- `POST /api/strava/sync`
- `POST /api/treinos/concluir`
- `POST /api/votos`
- `PUT /api/heroi`
- `PUT /api/saude/peso`
- `PUT /api/treinos/personalizados/{id}`

## Inventário de arquivos

### .github

- `.github/dependabot.yml`
- `.github/workflows/android-ci.yml`
- `.github/workflows/arsenal-v3-ci.yml`
- `.github/workflows/avatar-v2-blender.yml`
- `.github/workflows/avatar-v2-lab.yml`
- `.github/workflows/avatar-v3-ci.yml`
- `.github/workflows/backend-ci.yml`
- `.github/workflows/ci-changes.yml`
- `.github/workflows/frontend-ci.yml`
- `.github/workflows/load-ci.yml`
- `.github/workflows/postgres-backup.yml`
- `.github/workflows/release-ci.yml`
- `.github/workflows/security-ci.yml`

### Raiz

- `.gitignore`
- `AGENTS.md`
- `DESIGN.md`
- `README.md`
- `github-sync.ps1`
- `package.json`
- `vercel.json`

### android

- `android/README.md`
- `android/app/build.gradle.kts`
- `android/app/src/androidTest/java/com/dnl8/fitnessrpg/HealthOverviewUiTest.kt`
- `android/app/src/main/AndroidManifest.xml`
- `android/app/src/main/java/com/dnl8/fitnessrpg/AuthRepository.kt`
- `android/app/src/main/java/com/dnl8/fitnessrpg/FitnessScreen.kt`
- `android/app/src/main/java/com/dnl8/fitnessrpg/HealthConnectManager.kt`
- `android/app/src/main/java/com/dnl8/fitnessrpg/HealthOverview.kt`
- `android/app/src/main/java/com/dnl8/fitnessrpg/HealthOverviewScreen.kt`
- `android/app/src/main/java/com/dnl8/fitnessrpg/MainActivity.kt`
- `android/app/src/main/java/com/dnl8/fitnessrpg/MurimApiContract.kt`
- `android/app/src/main/java/com/dnl8/fitnessrpg/NativeApi.kt`
- `android/app/src/main/java/com/dnl8/fitnessrpg/PermissionsRationaleActivity.kt`
- `android/app/src/main/java/com/dnl8/fitnessrpg/SyncRepository.kt`
- `android/app/src/main/java/com/dnl8/fitnessrpg/SyncWorker.kt`
- `android/app/src/main/java/com/dnl8/fitnessrpg/TokenStore.kt`
- `android/app/src/main/res/drawable-nodpi/ic_launcher_foreground.png`
- `android/app/src/main/res/drawable/ic_launcher_monochrome.xml`
- `android/app/src/main/res/drawable/ic_launcher_murim.xml`
- `android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml`
- `android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml`
- `android/app/src/main/res/mipmap-hdpi/ic_launcher.png`
- `android/app/src/main/res/mipmap-hdpi/ic_launcher_round.png`
- `android/app/src/main/res/mipmap-mdpi/ic_launcher.png`
- `android/app/src/main/res/mipmap-mdpi/ic_launcher_round.png`
- `android/app/src/main/res/mipmap-xhdpi/ic_launcher.png`
- `android/app/src/main/res/mipmap-xhdpi/ic_launcher_round.png`
- `android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png`
- `android/app/src/main/res/mipmap-xxhdpi/ic_launcher_round.png`
- `android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png`
- `android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png`
- `android/app/src/main/res/values/colors.xml`
- `android/app/src/main/res/values/health_connect_privacy.xml`
- `android/app/src/main/res/values/ic_launcher_background.xml`
- `android/app/src/main/res/values/styles.xml`
- `android/app/src/main/res/values/themes.xml`
- `android/app/src/test/java/com/dnl8/fitnessrpg/HealthOverviewTest.kt`
- `android/app/src/test/java/com/dnl8/fitnessrpg/MurimApiContractTest.kt`
- `android/build.gradle.kts`
- `android/gradle.properties`
- `android/gradle/wrapper/gradle-wrapper.jar`
- `android/gradle/wrapper/gradle-wrapper.properties`
- `android/gradlew`
- `android/gradlew.bat`
- `android/scripts/test-ui.sh`
- `android/settings.gradle.kts`

### backend

- `backend/.dockerignore`
- `backend/.env.example`
- `backend/.gitignore`
- `backend/Dockerfile`
- `backend/README.md`
- `backend/alembic.ini`
- `backend/app/__init__.py`
- `backend/app/arsenal.py`
- `backend/app/arsenal_v3.py`
- `backend/app/arsenal_v3_routes.py`
- `backend/app/auth.py`
- `backend/app/catalog.py`
- `backend/app/completion.py`
- `backend/app/config.py`
- `backend/app/dashboard.py`
- `backend/app/data/achievements.json`
- `backend/app/data/catalog.json`
- `backend/app/data/equipment.json`
- `backend/app/data/equipment_v3.json`
- `backend/app/data/progression.json`
- `backend/app/dates.py`
- `backend/app/db.py`
- `backend/app/equipment.py`
- `backend/app/equipment_v3.py`
- `backend/app/health_import.py`
- `backend/app/health_summary.py`
- `backend/app/history.py`
- `backend/app/main.py`
- `backend/app/oracle.py`
- `backend/app/profile.py`
- `backend/app/progression.py`
- `backend/app/python_auth.py`
- `backend/app/python_auth_routes.py`
- `backend/app/quests.py`
- `backend/app/rewards.py`
- `backend/app/schema.py`
- `backend/app/state.py`
- `backend/app/strava.py`
- `backend/app/strava_config.py`
- `backend/app/training_progress.py`
- `backend/app/vows.py`
- `backend/app/weight.py`
- `backend/app/workouts.py`
- `backend/app/write_access.py`
- `backend/migrations/archive/0000_wild_shinobi_shaw.sql`
- `backend/migrations/archive/0001_workout_records.sql`
- `backend/migrations/archive/0002_health_import.sql`
- `backend/migrations/archive/0003_hero_workouts_and_arsenal.sql`
- `backend/migrations/archive/0004_workout_bosses.sql`
- `backend/migrations/archive/0005_daily_weekly_missions.sql`
- `backend/migrations/archive/0006_vows_and_achievements.sql`
- `backend/migrations/archive/0007_reward_ledger_and_loadouts.sql`
- `backend/migrations/baseline_schema.py`
- `backend/migrations/env.py`
- `backend/migrations/script.py.mako`
- `backend/migrations/versions/0001_drizzle_baseline.py`
- `backend/migrations/versions/0002_arsenal_v3.py`
- `backend/migrations/versions/0003_arsenal_v3_mode.py`
- `backend/pyproject.toml`
- `backend/scripts/check_bootstrap.py`
- `backend/scripts/legacy_preflight.py`
- `backend/scripts/load_fixture.py`
- `backend/tests/test_api.py`
- `backend/tests/test_arsenal_postgres.py`
- `backend/tests/test_arsenal_v3_postgres.py`
- `backend/tests/test_arsenal_v3_routes.py`
- `backend/tests/test_business_postgres.py`
- `backend/tests/test_catalog.py`
- `backend/tests/test_completion.py`
- `backend/tests/test_equipment.py`
- `backend/tests/test_equipment_v3.py`
- `backend/tests/test_health_limits.py`
- `backend/tests/test_health_summary_postgres.py`
- `backend/tests/test_history.py`
- `backend/tests/test_history_postgres.py`
- `backend/tests/test_legacy_preflight.py`
- `backend/tests/test_loadouts.py`
- `backend/tests/test_profile.py`
- `backend/tests/test_profile_postgres.py`
- `backend/tests/test_progression.py`
- `backend/tests/test_provider_contracts.py`
- `backend/tests/test_python_auth.py`
- `backend/tests/test_rewards.py`
- `backend/tests/test_training_progress.py`
- `backend/tests/test_training_progress_postgres.py`
- `backend/tests/test_weight.py`
- `backend/tests/test_weight_postgres.py`
- `backend/tests/test_workouts.py`
- `backend/tests/test_workouts_postgres.py`
- `backend/uv.lock`
- `backend/vercel.json`

### docs

- `docs/CHECKLIST-AVATAR-V2.md`
- `docs/HOMOLOGACAO-AVATAR-V2.md`
- `docs/auditoria.md`
- `docs/avatar-3d.md`
- `docs/ci.md`
- `docs/homologacao.md`
- `docs/mapa-mental/Murim-Mapa-Mental.canvas`
- `docs/mapa-mental/Murim-Mapa-Mental.md`
- `docs/mapa-mental/README.md`
- `docs/migracao-legado.md`
- `docs/neon-postgresql.md`
- `docs/plano-arsenal.md`
- `docs/publicacao-segura.md`
- `docs/python-auth-cutover.md`
- `docs/roteiro-visual-murim.md`

### frontend

- `frontend/.env.example`
- `frontend/.gitignore`
- `frontend/README.md`
- `frontend/app/api/[...path]/route.ts`
- `frontend/app/globals.css`
- `frontend/app/icon.svg`
- `frontend/app/layout.tsx`
- `frontend/app/page.tsx`
- `frontend/biome.json`
- `frontend/bun.lock`
- `frontend/components/arsenal-v3.tsx`
- `frontend/components/arsenal.tsx`
- `frontend/components/avatar-equipment-layer.tsx`
- `frontend/components/avatar-glb-preview.tsx`
- `frontend/components/avatar-v3-preview.tsx`
- `frontend/components/catalog.tsx`
- `frontend/components/custom-workouts.tsx`
- `frontend/components/equipment-art.tsx`
- `frontend/components/glyph.tsx`
- `frontend/components/health-connections.tsx`
- `frontend/components/health-import.tsx`
- `frontend/components/health.tsx`
- `frontend/components/login.tsx`
- `frontend/components/missions.tsx`
- `frontend/components/murim.tsx`
- `frontend/components/oracle.tsx`
- `frontend/components/pending-workouts.tsx`
- `frontend/components/profile.tsx`
- `frontend/components/providers.tsx`
- `frontend/components/training.tsx`
- `frontend/components/warrior-avatar-3d.tsx`
- `frontend/components/warrior-avatar.tsx`
- `frontend/components/weight.tsx`
- `frontend/experiments/avatar-v2/README.md`
- `frontend/experiments/avatar-v2/arsenal-glb.spec.ts.in`
- `frontend/experiments/avatar-v2/avatar-glb-preview.tsx.in`
- `frontend/experiments/avatar-v2/blender_rig.py`
- `frontend/experiments/avatar-v2/generate_models.py`
- `frontend/experiments/avatar-v2/glb-smoke.spec.ts.in`
- `frontend/experiments/avatar-v2/playwright.config.ts.in`
- `frontend/experiments/avatar-v2/prepare.mjs`
- `frontend/experiments/avatar-v2/skin_models.py`
- `frontend/experiments/avatar-v2/test-page.tsx.in`
- `frontend/experiments/avatar-v2/validate_art_budget.py`
- `frontend/experiments/avatar-v2/validate_models.py`
- `frontend/experiments/avatar-v2/validate_skin.py`
- `frontend/experiments/avatar-v3/ARSENAL-V3.md`
- `frontend/experiments/avatar-v3/README.md`
- `frontend/experiments/avatar-v3/anatomy.py`
- `frontend/experiments/avatar-v3/arsenal-v3-catalog.json`
- `frontend/experiments/avatar-v3/arsenal-v3-plan.json`
- `frontend/experiments/avatar-v3/desktop.spec.ts`
- `frontend/experiments/avatar-v3/lod.py`
- `frontend/experiments/avatar-v3/package_assets.py`
- `frontend/experiments/avatar-v3/playwright.config.ts`
- `frontend/experiments/avatar-v3/preview.html`
- `frontend/experiments/avatar-v3/rig.py`
- `frontend/experiments/avatar-v3/simulate_economy.py`
- `frontend/experiments/avatar-v3/validate_arsenal.py`
- `frontend/experiments/avatar-v3/validate_mesh.py`
- `frontend/lib/api.generated.ts`
- `frontend/lib/api.ts`
- `frontend/lib/auth.ts`
- `frontend/lib/avatar-preferences.ts`
- `frontend/lib/avatar-v3-energy.ts`
- `frontend/lib/avatar-v3-materials.ts`
- `frontend/lib/avatar-v3-performance.ts`
- `frontend/lib/avatar-v3-pose.ts`
- `frontend/lib/avatar-v3-quality.ts`
- `frontend/lib/avatar-v3-skin-mask.ts`
- `frontend/lib/avatar-v3-visual.ts`
- `frontend/lib/equipment-art.ts`
- `frontend/lib/health-api.ts`
- `frontend/lib/pending-workouts.ts`
- `frontend/lib/rpg-api.ts`
- `frontend/lib/theme-tokens.ts`
- `frontend/lib/upstream.ts`
- `frontend/lib/workout-draft.ts`
- `frontend/next.config.mjs`
- `frontend/package.json`
- `frontend/playwright.config.ts`
- `frontend/postcss.config.mjs`
- `frontend/proxy.ts`
- `frontend/public/assets/avatar-v2/cacador.glb`
- `frontend/public/assets/avatar-v2/murim.glb`
- `frontend/public/assets/mascote-murim.svg`
- `frontend/scripts-generate-api.mjs`
- `frontend/shared/boss.ts`
- `frontend/shared/focus.ts`
- `frontend/shared/health.ts`
- `frontend/shared/training.ts`
- `frontend/tests/arsenal-glb.spec.ts`
- `frontend/tests/arsenal-v3.spec.ts`
- `frontend/tests/arsenal-visual.spec.ts`
- `frontend/tests/avatar-v3-homologation.spec.ts`
- `frontend/tests/avatar-v3-integration.spec.ts`
- `frontend/tests/flow.spec.ts`
- `frontend/tests/google-login.ts`
- `frontend/tests/google.spec.ts`
- `frontend/tests/provider.py`
- `frontend/tsconfig.json`
- `frontend/vercel.json`

### scripts

- `scripts/check-arsenal-economy.mjs`
- `scripts/check-equipment-art.mjs`
- `scripts/check-fastapi-catalog.mjs`
- `scripts/check-fastapi-equipment.mjs`
- `scripts/check-fastapi-progression.mjs`
- `scripts/check-fastapi-rewards.mjs`
- `scripts/load/carbon.js`
- `scripts/postgres-backup.sh`
- `scripts/release-gate.mjs`
- `scripts/release-gate.test.mjs`
- `scripts/release-smoke.mjs`
- `scripts/sync-github.ps1`

### src

- `src/types/fitness.ts`
- `src/utils/athleticAnatomy.ts`
- `src/utils/equipmentCatalog.ts`
- `src/utils/exerciseMotion.ts`
- `src/utils/healthParsers.ts`
- `src/utils/offlineWorkoutQueue.ts`
- `src/utils/progressionCurves.ts`
- `src/utils/restAlert.ts`
- `src/utils/rpgLogic.test.ts`
- `src/utils/rpgLogic.ts`
- `src/utils/workoutCatalog.ts`


## Documentação da migração vigente

- [Roadmap Carbon](../ROADMAP-MIGRACAO.md)
- [Checklist Avatar V3 — Blender](../CHECKLIST-AVATAR-V3-BLENDER.md)
- [Histórico de geração Meshy (arquivado)](../CHECKLIST-AVATAR-V3-MESHY.md)

As entradas acima complementam o índice gerado anteriormente; não constituem uma nova geração integral do índice.
