# Dimensionamento: quanto o Convite pro Salão ajuda na meta de 5 milhões

A meta, segundo o briefing, é levar o Comer Fora de 2,5 milhões para 5 milhões de usuários ativos até 2028. A lacuna é de **2,5 milhões**.

A pergunta é: quantos usuários ativos **a mais** o convite depois do pedido traz por ano? A conta é um funil, de cima para baixo. Cada linha é uma premissa, com a fonte. Os valores ficam em `lib/regras/dimensionamento.ts`; para mudar na hora, edite lá e rode `npm run dimensionar`.

## A conta

| Etapa | Conservador | Base | Otimista |
| --- | --- | --- | --- |
| Usuários do iFood (briefing) | 65,00 mi | 65,00 mi | 65,00 mi |
| Restaurantes de sempre por cliente | 1 | 2 | 2 |
| Pedem do mesmo restaurante 2 ou mais vezes em 60 dias | 25% → 16,25 mi | 35% → 22,75 mi | 45% → 29,25 mi |
| Pelo menos um desses restaurantes tem salão, está no Comer Fora e tem campanha | 10% → 1,63 mi | 28% → 6,31 mi | 44% → 12,80 mi |
| Mora a até 3 km do restaurante | 50% → 813 mil | 60% → 3,79 mi | 70% → 8,96 mi |
| Ainda não usa o Comer Fora | 96% → 780 mil | 96% → 3,64 mi | 96% → 8,60 mi |
| Visitas a mais em 12 meses (com convite, menos o controle) | 8% → 62 mil | 15% → 545 mil | 25% → 2,15 mi |
| Continua ativo depois da primeira visita | 30% → 19 mil | 45% → 245 mil | 63% → 1,35 mi |
| **Usuários ativos a mais por ano** | **19 mil** | **245 mil** | **1,35 mi** |
| Parte da lacuna de 2,5 mi em 2 anos | 1% | 20% | 108% |

"Visitas a mais" já desconta o grupo de controle: conta só quem foi por causa do convite.

## Muitos restaurantes, não um

O convite não depende de um restaurante só. Cada restaurante do Comer Fora convida os **próprios** clientes de delivery, e cada cliente costuma ter mais de um restaurante de sempre (a pizzaria de sexta, o japonês, a cantina). Cada um é uma chance de convite. Por isso a conta usa a chance de **pelo menos um** deles estar no Comer Fora com campanha: com 15% de chance para cada restaurante e 2 restaurantes de sempre, são 28% (1 − 0,85²).

É também por isso que o produto cresce sozinho: cada restaurante que entra no Comer Fora e liga a campanha passa a converter a base dele, sem o iFood precisar comprar mídia.

## Como ler

- **No cenário base, o convite traz cerca de 245 mil usuários ativos por ano, uns 20% da lacuna em 2 anos.** É um canal entre vários (reserva de mesa, totem, divulgação no salão), e é o mais barato: usa a tela de acompanhamento, que já existe, e as ofertas, que o restaurante já paga.
- **O otimista passa da lacuna (108%).** Ele é o teto, com tudo dando certo ao mesmo tempo; serve para mostrar o tamanho da base, não como promessa.
- **A alavanca que mais pesa é a cobertura de restaurantes**, e é a que o iFood mais controla:

| Mudança no cenário base | Usuários a mais por ano | Parte da lacuna em 2 anos |
| --- | --- | --- |
| Base | 245 mil | 20% |
| Cobertura de 15% para 30% por restaurante | 451 mil | 36% |
| Retenção de 45% para 63% (o número do Rio) | 344 mil | 27% |
| As duas juntas | 632 mil | 51% |

- **Por isso o produto também serve ao time comercial.** O mesmo cruzamento que acha o cliente (pede sempre, mora perto, nunca foi) acha o restaurante: os que têm salão, muito pedido recorrente por perto e ainda não estão no Comer Fora. Essa lista é o próximo passo da seção 14.

## Cuidados

- O briefing não traz a frequência de pedidos, quantos restaurantes de sempre cada cliente tem, nem a distância; essas premissas são nossas. Por isso há três cenários, e não um número só.
- A taxa de visitas a mais vem do simulador, que também usa premissas (30% salvam, 40% visitam, 3% vão sozinhos). O piloto com grupo de controle existe para trocar essa premissa por um número medido.
- A conta não soma quem já usa o Comer Fora e volta por causa do convite de volta (6.2). Ele aumenta a frequência, mas não conta como usuário novo.
