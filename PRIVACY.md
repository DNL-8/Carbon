# Privacidade — Murim (Carbon)

> Aviso técnico inicial, não uma declaração de conformidade integral com a LGPD nem uma política definitiva. A identificação formal do controlador, o canal de atendimento, as bases legais aplicáveis, os prazos de retenção e os procedimentos de direitos dos titulares precisam ser formalizados antes de ampliação do uso.

## Dados e finalidades

| Categoria | Finalidade no aplicativo |
| --- | --- |
| Identidade Google (nome, e-mail, identificador da conta e vínculo) | Autenticação e separação de contas |
| Treinos, perfil de jogo, XP/Qi, inventário e histórico | Execução de treinos e progressão RPG |
| Peso, passos, sono, frequência cardíaca, atividades e calorias autorizadas | Registros, gráficos e indicadores de recuperação |
| Sessões, permissões e dados técnicos de sincronização | Segurança e continuidade do serviço |

Dados de saúde são dados pessoais sensíveis e requerem proteção especial. Os indicadores do aplicativo são informativos e não constituem diagnóstico médico.

## Serviços e integrações

- **Google:** autenticação OAuth/OIDC. Não há login por senha nem sessão autenticada de visitante. A demonstração web usa dados fictícios em memória, sem API ou persistência; o progresso é descartado ao sair ou recarregar. O cadastro automático é limitado a dez contas existentes. O cadastro fechado é o padrão; o mantenedor pode habilitar cadastro Google verificado.
- **Vercel e Neon:** hospedagem da aplicação e persistência PostgreSQL. Localização, transferências internacionais e condições contratuais de tratamento precisam ser avaliadas pelo responsável.
- **Health Connect:** sincronização de dados autorizados no Android; permissões podem ser revogadas pelo sistema. Revogação não equivale a excluir dados já importados. Há limites de reconciliação documentados no [guia Android](android/README.md).
- **Strava:** integração opcional por OAuth para importação de atividades, com possibilidade de desconexão. Dados anteriormente importados podem permanecer.
- **Gemini:** o Oráculo envia a pergunta, perfil e progressão de jogo e resumo dos treinos. O resumo de recuperação e carga somente é incluído mediante autorização na consulta. Não inclua informações clínicas desnecessárias nas perguntas. O tratamento pelo provedor está sujeito aos respectivos termos e configurações; não se presume exclusão imediata ou ausência de retenção.

## Proteção e retenção

A API aplica autorização por conta. Sessões têm hash no servidor e cookies protegidos; o Android usa armazenamento criptografado para o cookie. Backups PostgreSQL são criptografados e devem ser restaurados apenas em ambiente autorizado. Os prazos de retenção de registros, backups e logs precisam ser formalizados e aplicados. Não publicar dados reais de saúde em testes, artefatos, logs ou documentação.

## Direitos e controles

O titular pode revogar permissões do Health Connect, desconectar integrações quando disponível e encerrar a sessão. Esses controles não substituem direitos de acesso, correção, portabilidade, revogação do consentimento e eliminação previstos na legislação quando aplicáveis. Ainda não há confirmação de um fluxo completo de exportação e exclusão de conta e dados; não se promete exclusão automática de backups ou dados de terceiros. Solicitações devem ser encaminhadas de forma privada ao responsável pelo projeto, sem exposição de dados pessoais no GitHub. O canal formal de atendimento está pendente.

Consulte [segurança](SECURITY.md), [autenticação](docs/python-auth-cutover.md), [homologação](docs/homologacao.md) e [publicação segura](docs/publicacao-segura.md).
