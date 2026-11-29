# Estado atual — Carbon

Referência de código: `00060a434a4425289dbab67f80eca9c5d9edd1f7` (29/11/2026).

- Primeira versão: dez usuários autenticados; cadastro Google fechado por padrão, abertura opcional. Novos cadastros automáticos contam registros de auth_user sob bloqueio transacional; contas vinculadas continuam acessíveis.
- Demonstração visitante web: Início, Treino, Saúde e Arsenal com dados fictícios, estado em memória, sem sessão autenticada, API ou persistência. Não representa acesso ao Android ou aos dados pessoais.
- Testes de capacidade e visitante foram adicionados no SHA de referência; execução ainda não confirmada nesta revisão.
- Status Vercel reportados como sucesso para web e API; não equivalem aos jobs completos de CI nem comprovam promoção dos domínios.
- V3 experimental desativado por padrão; manter gates físicos, artísticos, assets, migrações e publicação segura. Release v1.0.0 pendente.
- Consulte [CI](ci.md), [homologação](homologacao.md), [publicação segura](publicacao-segura.md) e [autenticação](python-auth-cutover.md).
