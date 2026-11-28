# Arsenal V3 — plano aprovado

## Estrutura

250 equipamentos principais, distribuídos em cinco slots. Os 26 mantos e capas existentes ficam fora dessa contagem, como cosméticos opcionais; a transição deve preservar propriedade, IDs e benefícios antigos até que a migração seja validada.

| Slot | Murim | Caçador | Universal | Total | IDs antigos preservados | Novos IDs necessários |
|---|---:|---:|---:|---:|---:|---:|
| Elmo | 23 | 23 | 4 | 50 | 26 | 24 |
| Peitoral | 23 | 23 | 4 | 50 | 26 | 24 |
| Calça | 23 | 23 | 4 | 50 | 0 | 50 |
| Botas | 23 | 23 | 4 | 50 | 0 | 50 |
| Arma | 23 | 23 | 4 | 50 | 26 | 24 |
| Total | 115 | 115 | 20 | 250 | 78 | 172 |

Universais são equipamentos sem requisito exclusivo de uma trilha (não necessariamente gratuitos). Os dois itens iniciais continuam iniciais. A trilha de aquisição não restringe o personagem que pode usar uma peça já possuída.

| Raridade | Por slot | Total |
|---|---:|---:|
| Comum | 13 | 65 |
| Incomum | 11 | 55 |
| Raro | 9 | 45 |
| Épico | 7 | 35 |
| Lendário | 5 | 25 |
| Mítico | 3 | 15 |
| Divino | 2 | 10 |

A meta de cinco lendários por slot exige revisar alguns itens antigos: não reduzir silenciosamente sua raridade, preço pago ou benefícios. Planejar a classificação e comunicar diferenças antes da migração. Trinta conjuntos e sessenta famílias visuais são metas, não modelos já entregues.

## Plano de compatibilidade e execução

- [x] Decisão de estrutura, raridades e direção artística.
- [x] Mapeamento dos 104 IDs existentes, em arsenal-v3-plan.json.
- [x] Criar 172 IDs principais adicionais, sem recriar os 78 principais existentes.
- [ ] Preservar os 26 IDs de capas como cosméticos separados; definir compatibilidade dos bônus e conjuntos legados sem perda.
- [ ] Definir raridades, aquisição, bônus e balanceamento dos 250 itens; testar todos os requisitos.
- [ ] Atualizar contratos FastAPI e TypeScript, persistência e migração Alembic reversível, quando necessária.
- [ ] Adicionar cinco slots no Arsenal e compatibilidade cruzada, validar todos os inventários e conjuntos anteriores.
- [ ] Integrar modelos modulares, sockets, calças e botas, com testes de encaixe em ambos os personagens.
- [ ] Carregar apenas os modelos equipados; Ultra 350 mil (corpo 200 mil, detalhes 150 mil), Alto 200 mil como padrão, Médio 100 mil, Econômico 50 mil. Perfis e adaptação gráfica ainda não implementados.
- [ ] Testar em hardware real e homologar antes da main e do deploy.

Referência Murim: Log-in Murim. Caçador: mercenário medieval europeu, pele marrom média quente. Arte original, não reproduções de ilustrações.

Status: plano aprovado e mapeamento preparatório, sem alteração do catálogo ativo, banco, inventários ou produção.

## Catálogo experimental gerado
`arsenal-v3-catalog.json`: 250 principais (78 antigos e 172 novos) e 26 cosméticos legados. Nomes originais preservados; novos nomes exclusivos por ID. Seis promoções de raridade propostas, sem aplicar mudança aos atributos, preços ou raridades do catálogo ativo. Novos itens têm balanceamento e modelo pendentes; não são compráveis. Validação independente em `validate_arsenal.py` e workflow `arsenal-v3-ci.yml`. A validação desta etapa é estrutural, não econômica. Nenhuma alteração em produção.

## Conjuntos e famílias — classificação experimental
30 conjuntos: dez legados preservados integralmente, nove novos Murim, nove novos Caçador e dois universais. Cada novo conjunto tem pelo menos uma opção em todos os cinco slots. Os antigos mantêm seus membros e bônus, inclusive capas; não recebem bônus novos automaticamente. Sessenta famílias visuais planejadas (12 por categoria); classificação de cada item principal por família; famílias sem itens compatíveis ficam reservadas para revisão visual, sem forçar uma silhueta incorreta. Bônus novos, geometria e aprovação artística continuam pendentes. A classificação inicial usa nomes e trilhas e deve ser revisada antes da implementação. CI estrutural anterior aprovada: 46184550180.

## Balanceamento experimental
A CI dos conjuntos/famílias foi aprovada (46184787078). Os 172 novos itens receberam proposta de compra, requisito, preço, atributo especializado e pontuação. Preços base por estágio: 25/90/160/260/400/600/850/1100 moedas; calças/botas custam 60% arredondados para cima ao múltiplo de 5 e dão 1–5 pontos percentuais em um atributo, contra 3–14 nos novos slots principais. Universais exigem uma das duas trilhas explicitamente, não acesso gratuito; divino exige o estágio final disponível em cada trilha. Raridades altas novas foram redistribuídas entre Murim e Caçador para evitar concentração universal, sem alterar cotas por slot ou registros legados. Conjuntos novos: +4% com duas peças, +10% com quatro, sem acumular os limiares ou acrescentar bônus na quinta. A economia agregada, sinergia dos cinco slots, transição de bônus legados de capa e compatibilidade do backend precisam de simulação e homologação antes de ativar. Valores são proposta experimental, não preços ativos.
