# Segurança — Murim (Carbon)

## Escopo

O projeto mantém a linha atual em `main`, com publicação manual após CI, backup restaurável e homologação. Não há política formal de suporte a versões antigas nem SLA de correção. Recursos experimentais não devem ser habilitados em produção antes da homologação.

## Reportar uma vulnerabilidade

- Prefira um relato privado em [Security → Advisories](https://github.com/DNL-8/Carbon/security/advisories), caso a opção de reportar vulnerabilidade privada esteja disponível.
- Se não estiver disponível, solicite ao mantenedor DNL-8 um canal privado. Não publique detalhes de exploração, tokens, credenciais, dados pessoais ou capturas com dados reais em issues, PRs ou comentários públicos.
- Inclua versão/commit, componente afetado, descrição, impacto e passos mínimos de reprodução em ambiente isolado, com dados sintéticos. Informe possíveis mitigações sem expor informações sensíveis.
- Aguarde avaliação e coordene a divulgação com o mantenedor. Não há prazo de resposta garantido.

## Controles e práticas

- Google OAuth/OIDC, autorização de proprietário no FastAPI, sessões com hash no servidor, cookies protegidos e validação da origem de escritas.
- Segredos em variáveis privadas; não versionar tokens, cookies, URLs de banco com senha, IDs de contas autorizadas ou dados de saúde.
- Backup criptografado do PostgreSQL, restauração isolada e migrações autorizadas. Não realizar testes de carga, exploração ou restauração sobre produção.
- CodeQL e auditoria de dependências na CI são verificações auxiliares; não garantem ausência de vulnerabilidades.
- Usar dados sintéticos nos testes e evidências públicas. A homologação real de provedores e dispositivo físico é separada da CI.

Consulte [autenticação](docs/python-auth-cutover.md), [CI](docs/ci.md), [publicação segura](docs/publicacao-segura.md) e [privacidade](PRIVACY.md).
