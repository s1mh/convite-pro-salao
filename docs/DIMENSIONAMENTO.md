# Dimensionamento: quanto o Convite pro Salão ajuda na meta de 5 milhões

A meta, segundo o briefing, é levar o Comer Fora de 2,5 milhões para 5 milhões de usuários ativos até 2028. A lacuna é de **2,5 milhões**.

A pergunta é: quantos usuários ativos **a mais** o convite depois do pedido traz por ano? A conta é um funil, de cima para baixo. Cada linha é uma premissa, com a fonte. Os valores ficam em `lib/regras/dimensionamento.ts`; para mudar na hora, edite lá e rode `npm run dimensionar`.

## A conta

| Etapa | Conservador | Base | Otimista |
| --- | --- | --- | --- |
| Usuários do iFood (briefing) | 65,00 mi | 65,00 mi | 65,00 mi |
| Pedem do mesmo restaurante 2 ou mais vezes em 60 dias | 25% → 16,25 mi | 35% → 22,75 mi | 45% → 29,25 mi |
| Esse restaurante tem salão, está no Comer Fora e tem campanha no ar | 10% → 1,63 mi | 15% → 3,41 mi | 25% → 7,31 mi |
| Mora a até 3 km do restaurante | 50% → 813 mil | 60% → 2,05 mi | 70% → 5,12 mi |
| Ainda não usa o Comer Fora | 96% → 780 mil | 96% → 1,97 mi | 96% → 4,91 mi |
| Visitas a mais em 12 meses (com convite, menos o controle) | 8% → 62 mil | 15% → 295 mil | 25% → 1,23 mi |
| Continua ativo depois da primeira visita | 30% → 19 mil | 45% → 133 mil | 63% → 774 mil |
| **Usuários ativos a mais por ano** | **19 mil** | **133 mil** | **774 mil** |
| Parte da lacuna de 2,5 mi em 2 anos | 1% | 11% | 62% |

"Visitas a mais" já desconta o grupo de controle: conta só quem foi por causa do convite.

## Como ler

- **No cenário base, o convite traz cerca de 130 mil usuários ativos por ano, uns 11% da lacuna em 2 anos.** Não fecha a meta sozinho, e não precisa: é um canal entre vários (reserva de mesa, totem, divulgação no salão). A diferença é o custo. Para o iFood, o canal é quase de graça: usa a tela de acompanhamento, que já existe, e as ofertas, que o restaurante já paga.
- **A alavanca que mais pesa é a cobertura de restaurantes.** O funil multiplica as etapas, então dobrar uma delas dobra o resultado. A que o iFood mais controla é "o restaurante recorrente do cliente está no Comer Fora com campanha":

| Mudança no cenário base | Usuários a mais por ano | Parte da lacuna em 2 anos |
| --- | --- | --- |
| Base | 133 mil | 11% |
| Cobertura de 15% para 30% | 266 mil | 21% |
| Retenção de 45% para 63% (o número do Rio) | 186 mil | 15% |
| As duas juntas | 372 mil | 30% |

- **Por isso o produto também serve ao time comercial.** O mesmo cruzamento que acha o cliente (pede sempre, mora perto, nunca foi) acha o restaurante: os que têm salão, muito pedido recorrente por perto e ainda não estão no Comer Fora. Essa lista é o próximo passo da seção 14.

## Cuidados

- O briefing não traz a frequência de pedidos nem a distância dos clientes; as premissas 1 e 3 são nossas. Por isso há três cenários, e não um número só.
- A taxa de visitas a mais vem do simulador, que também usa premissas (30% salvam, 40% visitam, 3% vão sozinhos). O piloto com grupo de controle existe para trocar essa premissa por um número medido.
- A conta não soma quem já usa o Comer Fora e volta por causa do convite de volta (6.2). Ele aumenta a frequência, mas não conta como usuário novo.
