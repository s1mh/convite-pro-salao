# Referências visuais

Observações feitas a partir dos dois vídeos do app (gravados em 11/12/2026) e de 16 prints avulsos. O material bruto fica em `referencias/` e **não vai para o repositório** (está no `.gitignore`).

- `referencias/video_pedido.MP4`: 39 s, 20 quadros extraídos (`pedido_01` a `pedido_20`).
- `referencias/video_comer_fora.MP4`: 31 s, 16 quadros extraídos (`comer_fora_01` a `comer_fora_16`).
- `referencias/prints/`: 16 prints (`IMG_1073` a `IMG_1091`).

Os quadros foram reduzidos para 440 px de largura (o original tem 1320 x 2868), o que basta para estudar layout.

## Cuidados com dados reais

- **O quadro `pedido_13` mostra um CPF real**, na linha "CPF na nota". Não usar esse quadro em nada, não copiar, não recortar.
- Vários quadros mostram o **primeiro nome e o endereço reais do Samuel** (saudação da home, endereço de entrega). Também não usar. No protótipo, só nomes e endereços fictícios.
- Todos os restaurantes, logos, fotos de pratos e marcas de bebida que aparecem são reais. Nenhum deles entra no produto nem neste repositório. Por isso este arquivo descreve os padrões sem citar nomes.
- A carteira de pagamento que aparece é de um banco real. No protótipo, pagamento aparece como "Pix" ou "Cartão final 0000", genérico.

## Paleta (medida nos pixels)

Os valores vêm de vídeo comprimido, então são aproximados.

| Uso | Cor medida | Sugestão de token |
| --- | --- | --- |
| Vermelho de ação no delivery (botões "Continuar", "Fazer pedido", "Ver sacola") | `#E6002D` | `--vermelho: #EA1D2C` |
| Vermelho de fundo do Comer Fora (cabeçalho "ofertas por 1 real") | `#FF1729` a `#FF1A37` | mesmo vermelho, com gradiente para rosa |
| Preto dos botões do Comer Fora ("Check-in", "Reservar", "Salvar benefício", "Confirmar") | `#070707` a `#151515` | `--preto: #151515` |
| Cinza de fundo de botão secundário, barra de busca e cartões | `#F2F2F2` | `--cinza-claro: #F2F2F2` |
| Verde dos selos de benefício ("2 por 1", "Cortesia"): fundo | `#E9FBF1` | `--verde-claro: #E9FBF1` |
| Verde do texto/ícone ("Aberto agora", selos, cupom no resumo) | `#00612D` | `--verde: #00612D` (texto), `#0C9B47` (ícone) |
| Roxo do Clube (diamante, cupons) | `#952FEF` | `--roxo: #952FEF` |
| Roxo claro (faixa "Você ganhou cupons") | `#F6E5FE` | `--roxo-claro: #F6E5FE` |
| Fundo das telas | branco | `#FFFFFF` |
| Texto principal | quase preto | `#1A1A1A` |
| Texto secundário (categoria, distância, horário) | cinza médio | `#717171` |

Leitura importante: **no delivery a ação principal é vermelha; no Comer Fora a ação principal é preta**, com o vermelho reservado para marca e banners. Um convite pro salão que aparece na tela do delivery mas leva ao Comer Fora pode usar essa transição.

## Tipografia

- Sans-serif geométrica e arredondada, própria do app. Não vamos usar a fonte proprietária: a ideia é usar uma fonte livre parecida (decidir na Etapa 1).
- Hierarquia curta: título de seção em ~20 px peso médio ("Perto de você", "Resumo de valores", "Benefícios pra você"); nome de restaurante em ~18 px; corpo em 14 px; metadados em 12 px cinza.
- Cabeçalhos de tela pequenos e centralizados, às vezes em caixa alta ("SACOLA", "CUPONS").
- Preços sempre no formato "R$ 46,80", com vírgula e espaço.

## Formas e espaçamento

- Margem lateral de ~16 px em todas as telas.
- Cartões com cantos de ~12 px; fotos de restaurante com cantos de ~12 a 16 px.
- Folha branca com cantos superiores de ~24 px sobrepondo a foto do topo (página do restaurante, sacola).
- Botão de voltar: círculo cinza claro de ~40 px com seta fina, no canto superior esquerdo.
- Botões principais: altura ~48 px, cantos de ~8 px, largura cheia ou meia largura.
- Selos (badges): pílula pequena com ícone à esquerda, fundo claro e texto escuro da mesma cor.
- Filtros: chips brancos com borda cinza, cantos totalmente arredondados ("Aberto agora", "Leve 2, pague 1", "Ganhe cortesia", "Desconto no Local").
- Pouca sombra. A separação vem do cinza `#F2F2F2` e de divisores finos.

## Estrutura de telas observadas

### Delivery (vídeo de pedido)

1. **Home do app:** saudação + endereço no topo, faixa roxa de cupons, grade de atalhos com ícones 3D, banner grande em carrossel, carrossel "Últimas lojas" com cartões pequenos (logo redondo, selo de benefício, nome).
2. **Página do restaurante (delivery):** foto no topo, logo redondo centralizado sobre a folha branca, nome, "Entrega rastreável · 4.5 km · Mín R$ 15,00", nota com estrela, linha "Padrão · 27-42 min · R$ 14,99". Cardápio em lista com foto à direita.
3. **Montagem do item:** grupos sanfonados ("Escolha o produto", "Escolha o acompanhamento") com etiqueta preta "Obrigatório" que vira verde "Concluído". Barra fixa embaixo em preto com o passo atual ("Escolha a bebida 2/3"), seletor de quantidade e botão "Adicionar R$ 46,80" que fica vermelho quando completo.
4. **Sacola:** itens com subitens numerados, "Peça também" em carrossel, linha de cupom, e o bloco **Resumo de valores**: Subtotal, Taxa de entrega, Taxa de serviço (com ícone de ajuda), Cupom (em verde, negativo) e Total em negrito. Barra fixa: "Total com a entrega R$ 52,78 / 1 item" + botão vermelho "Continuar".
5. **Entrega:** endereço com "Trocar" em vermelho, opções "Padrão" e "Rápida" em cartões com rádio.
6. **Pagamento:** bloco da carteira, Clube aplicado, gorjeta, resumo de valores repetido, botão "Revisar pedido · R$ 52,78".
7. **Revise o seu pedido:** folha de baixo (bottom sheet) sobre fundo escurecido, lista com ícones (entrega, endereço, cupom, pagamento), botão vermelho "Fazer pedido" e link "Alterar pedido".

O bloco **Resumo de valores** é a base perfeita para a comparação delivery versus salão (seção 6.4 do CLAUDE.md): o cliente já está acostumado a ler essas linhas.

### Comer Fora (vídeo e prints)

1. **Entrada:** pelo menu "Aproveite o iFood!" (grade de atalhos em cartões brancos sobre fundo desfocado), item "Comer Fora" com selo "Novo".
2. **Home do Comer Fora:** cabeçalho vermelho com ilustração e o selo "ifood pra comer fora", link "Acompanhe sua jornada no Comer Fora", busca, quatro blocos quadrados coloridos com foto ("Ofertas a R$1", "2 por 1", "Reserva de mesa", "Doce Grátis"), carrossel "Perto de você" (foto grande, selo verde no canto, logo + nome + distância embaixo), banners de oferta, e a lista "Restaurantes pra comer fora" com chips de filtro e grade de 2 colunas (foto, nome, categoria, "Aberto até 23h · 1.2 km", selo).
3. **Mapa:** mapa cinza claro, pinos com o logo do restaurante e o benefício escrito embaixo, ponto azul da posição do usuário, botão de centralizar, carrossel de cartões na parte de baixo ("Aberto · nome · 0.6 km · categoria").
4. **Página do restaurante (Comer Fora):** foto no topo, folha branca, nome, "594 m · Sorvetes · $$", "Aberto agora · 10:00-21:30" em verde, botão cinza "Como chegar", abas "Benefícios / Fotos / Sobre" com sublinhado, cartão "Benefícios pra você" (foto + título + regra curta + etiquetas como "Todos os dias", "Dia e Noite"), checklist em duas colunas "O que você pode aproveitar", mini mapa com pino vermelho e endereço. **Barra fixa embaixo: "Avaliar" (cinza) + "Check-in" ou "Salvar benefício" (preto).**
5. **Reserva de mesa:** cabeçalho vermelho com ilustração de garçom ("Chegou, sentou, comeu: Reserve mesa direto no iFood"), atalhos redondos de benefício, listas curadas. Na página: contador de pessoas, **faixa de dias em quadrados (selecionado em preto)**, horários em pílulas, botão preto "Reservar". Tela "Confirme as informações" com data, horário, convidados, endereço, observação e "Regras e condições".

## Tom dos textos

- Informal e curto, com "pra": "Benefícios pra você", "Pra ganhar recompensas", "Peça também", "Perto de você".
- Benefícios em fórmulas fixas: "2 por 1", "Leve 2, pague 1", "Ganhe cortesia", "Doce grátis", "Desconto no Local".
- Sem pressão e sem exclamação em excesso. Rótulos de botão são verbos simples: "Continuar", "Reservar", "Confirmar", "Check-in".

## O que não aparece nas referências (lacunas)

- **Tela de acompanhamento do pedido (pedido confirmado).** O vídeo para em "Revise o seu pedido". É justamente onde o convite aparece no nosso produto. Vamos desenhar essa tela seguindo os padrões acima (folha branca, ícones em lista, tempo de entrega em destaque).
- **O fluxo de check-in em si** (o que acontece depois de tocar em "Check-in"). Só vemos o botão.
- **Telas do lado do restaurante** (portal do parceiro). Vamos usar o mesmo vocabulário visual em versão de computador.

## Como aplicar no protótipo

- Tokens de cor acima como variáveis do Tailwind.
- Moldura de celular com largura de 390 px para as telas do cliente.
- Convite pós-pedido: cartão branco no estilo de "Benefícios pra você", selo verde, e a comparação no formato do "Resumo de valores".
- Botões do lado Comer Fora em preto; vermelho fica para marca, destaques e o mundo do delivery.
- Fotos de restaurantes substituídas por ilustrações simples ou blocos de cor com ícone, já que não podemos usar fotos reais.
