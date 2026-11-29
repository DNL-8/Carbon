# Murim para Android

O aplicativo Kotlin e Jetpack Compose lê dados autorizados no Health Connect e os sincroniza com a API FastAPI. O PostgreSQL guarda os registros por conta.

- O aplicativo obtém o client ID OAuth público em `/api/mobile/config` e envia o ID token do Google ao FastAPI. O cookie de sessão fica em armazenamento local criptografado.
- A sincronização manual consulta os últimos 30 dias. As calorias diárias representam apenas energia ativa, sem metabolismo basal. Após atualizar o APK, conceda a permissão de calorias ativas no Health Connect. Valores históricos importados por versões anteriores podem representar calorias totais; a nova sincronização substitui somente os dias com medições ativas disponíveis, sem apagar os demais registros. O WorkManager pode executar a sincronização a cada seis horas quando há conexão e permissão para ler em segundo plano. O worker guarda um token de alterações criptografado por conta e conjunto de tipos autorizados. Sem alterações no mesmo dia, evita repetir a leitura. Quando há alterações, o token expira ou começa outro dia, recalcula a janela de 30 dias e só avança o checkpoint após confirmação de todos os lotes. A sincronização manual continua lendo a janela completa. Exclusões na origem não apagam registros históricos já importados; a propagação individual de exclusões e de alterações fora da janela ainda não foi implementada.
- A API recebe lotes de até 25 atividades e 25 métricas diárias. Ela deduplica atividades, atualiza sessões Health Connect com o mesmo identificador sem conceder XP novamente e preserva os valores de métricas omitidas. O contador de duplicatas inclui sessões atualizadas. Amostras de frequência cardíaca complementam sessões de exercício. Medições diárias ausentes ou inválidas são omitidas. O contrato legado de atividades ainda envia zeros para distância, calorias, elevação e zonas não coletadas; o relatório web trata esses zeros do Health Connect como indisponíveis, sem reescrever o histórico.
- Consulte os resultados em **Saúde → Sincronização**. O usuário pode revogar permissões no Health Connect. O backup automático do aplicativo Android está desativado.

## Resumo de saúde

A aba Resumo apresenta tempo em exercício, energia ativa, passos, sessão de sono mais longa e faixa de frequência cardíaca, com gráficos dos últimos sete dias. A ação Atualizar lê os registros autorizados e não os envia ao servidor; a aba Conexão mantém a sincronização existente. Os dados do resumo ficam somente em memória e são limpos ao retomar a atividade, trocar de conta ou alterar permissões. Lacunas indicam ausência de medição; não são inventados pontos, metas ou escores. O resumo usa a janela de leitura existente de 30 dias, filtrada para sete dias na apresentação.

## Ambiente local

As configurações locais do Android Studio (`.idea/`) não são versionadas. Abra a pasta `android/` como projeto Gradle; o IDE pode recriar esses arquivos localmente. O Gradle wrapper e os manifests permanecem versionados.

## Compilar

Use JDK 17, Android SDK 35 e o Gradle wrapper do projeto. O pacote de release é `com.dnl8.fitnessrpg`. O pacote de debug termina em `.debug`.

No Windows, dentro de android:

```powershell
.\gradlew.bat :app:testDebugUnitTest :app:assembleDebug
```

No Linux ou macOS, use `./gradlew :app:testDebugUnitTest :app:assembleDebug`. O APK é gerado em `app/build/outputs/apk/debug/app-debug.apk`. Configure `JAVA_HOME` e `ANDROID_HOME` se necessário.

## Homologar em aparelho físico

1. Registre no projeto Google Cloud o package e o SHA-1 da assinatura do APK instalado. Use o client web do mesmo projeto no FastAPI.
2. O build local usa `https://carbon-web-nine.vercel.app` por padrão. Para homologação isolada, informe `-PfitnessApiOrigin=https://seu-app.example` ou configure `FITNESS_API_ORIGIN` com a origem HTTPS correspondente a `APP_ORIGIN`. Use `./gradlew :app:signingReport` (no Windows, `.\\gradlew.bat :app:signingReport`) para obter o SHA-1 do certificado do APK que será instalado. Não publique a chave de assinatura.
3. Entre com cada conta autorizada. Importe dados com permissões integrais e parciais e confira os resultados em **Saúde**. Repita a importação e confirme a deduplicação.
4. Valide a sincronização em segundo plano, a revogação de permissões e a troca de conta durante a coleta.

O build e os testes unitários verificam o APK e o contrato HTTP. A homologação acima requer um dispositivo físico. [Configuração OAuth](../docs/python-auth-cutover.md)

## Testes instrumentados

O job Android executa os testes de interface Compose em emulador API 35 com dados sintéticos e publica capturas e relatórios, além do APK debug de CI. O APK de CI aponta para `https://murim-ci.example.test` e serve somente para testes de interface; para login/sincronização compile com a origem HTTPS real autorizada. O teste não concede permissões reais nem simula uma homologação completa do Health Connect. Em um emulador local iniciado, execute `./gradlew :app:connectedDebugAndroidTest` (Windows: `.\\gradlew.bat :app:connectedDebugAndroidTest`).

## Compatibilidade com Arsenal V2

A expansão de equipamentos, os filtros e o mascote pertencem à interface web e às regras de negócio do FastAPI; não representam novas telas de Arsenal no APK nativo. O fluxo de autenticação, Health Connect e sincronização descrito acima permanece separado. Consulte [Arsenal V2](../docs/plano-arsenal.md) e [homologação](../docs/homologacao.md) para o status do app completo.

## Acesso

O limite inicial de dez usuários é aplicado pelo backend. A demonstração visitante pertence somente à web; não cria sessão Android nem permite sincronizar saúde sem autenticação.
