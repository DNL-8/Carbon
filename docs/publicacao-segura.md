# Publicação segura e rollback — Carbon

Objetivo: liberar somente uma revisão homologada, sem introduzir infraestrutura paga nem credenciais adicionais na CI. O deploy automático permanece bloqueado nos três vercel.json. O workflow Release CI não publica nem altera dados.

## Antes de publicar

- Integrar a alteração na main depois da aprovação do PR e confirmar o SHA exato da main.
- Aguardar os sete workflows completos do push da main. Executar Release CI manualmente na main com expected_sha igual ao HEAD e smoke=false. O gate exige todos os 20 jobs aprovados, sem aceitar skips ou CI de SHA diferente.
- Verificar achados CodeQL e dependências, resultados k6, compatibilidade do frontend e API, configuração de autenticação e limites de custos. Registrar pendências físicas e recursos experimentais desativados.
- Confirmar no Vercel equipe deft8, projetos carbon-api e carbon-web, ambiente production, revisão e IDs dos deployments atualmente ativos. Guardar ambos os IDs como candidatos de rollback. Não divulgar tokens.
- Confirmar backup PostgreSQL criptografado recente e restaurável em ambiente isolado, com evidência de restauração, integridade e revisão Alembic. A restauração sintética da CI não comprova backup real.
- Se houver migração necessária, confirmar conexão direta, revisão, compatibilidade retroativa, backup real e autorização específica antes de executar upgrade. Nunca usar bootstrap de banco vazio em produção. Não executar downgrade destrutivo como rollback de aplicativo.
- Manter ENABLE_ARSENAL_V3=false até homologação física, pacote GLB de runtime, backup e migrações autorizadas. Não publicar recursos não preparados.

- Confirmar limite de cadastro, acesso das contas existentes e isolamento da demonstração visitante no SHA candidato. Não abrir cadastro ou alterar flags como parte de testes.

## Publicação manual autorizada

1. Preferir deployments production preparados sem atribuição dos domínios, no mesmo SHA aprovado, quando o ambiente oferecer esse recurso. Não promover um preview como se fosse o mesmo build de produção.
2. Verificar READY e os metadados de revisão de ambos os projetos. Validar candidatos em ambiente autorizado, com origem e configuração adequadas; manter dados e credenciais fora de logs.
3. Publicar backend compatível primeiro e frontend depois. Se não for possível testar candidatos sem domínio, não tratar a promoção como homologação prévia; registrar a limitação e usar janela controlada com rollback preparado.
4. Executar Release CI na main com expected_sha exato e smoke=true. O script testa /api/health e /api/ready diretamente e via proxy Next, além da página inicial. A revisão retornada é do backend; verificar separadamente SHA do frontend nos metadados Vercel.
5. Confirmar login Google real autorizado, navegação e fluxos essenciais. Não executar carga contra produção. Monitorar erros e manter evidências sem dados pessoais.

## Rollback

Ao detectar falha de readiness, versão divergente, autenticação ou regressão crítica, interromper a liberação. No Vercel, identificar e restaurar os deployments production anteriores compatíveis (frontend e backend), usando os IDs registrados antes da publicação. Verificar a revisão anterior, /api/health, /api/ready e a página inicial. O rollback da aplicação não desfaz migrações nem recupera dados. Em caso de incidente no banco, interromper escritas e seguir recuperação autorizada de backup, preservando os dados atuais; nunca restaurar por cima do banco ativo sem plano específico. Registrar motivo, SHA, IDs, horário, evidências e estado final.

## Evidências de carga local

[561ebff — Load CI](https://github.com/DNL-8/Carbon/actions/runs/46242103454): 10 usuários, 2016 requisições, p95 29,57 ms, p99 70,40 ms; 20 usuários, 4032 requisições, p95 40,77 ms, p99 106,07 ms. Zero erros HTTP, todos os checks aprovados, um débito por proprietário e observador intacto. PostgreSQL local descartável, não produção.

A execução real da publicação e do rollback permanece pendente. O workflow não exige token Vercel, não promove deployments nem configura proteção de branch.


Referência de código: [`00060a4`](https://github.com/DNL-8/Carbon/commit/00060a434a4425289dbab67f80eca9c5d9edd1f7). Testes novos de cadastro e visitante presentes; resultados de CI desse SHA ainda não confirmados. Vercel reporta sucesso para web e API, sem comprovar homologação ou promoção. Release v1.0.0 pendente.
