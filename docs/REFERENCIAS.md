# Referências visuais

Observações feitas a partir dos dois vídeos do app (gravados em 11/12/2026) e de 16 prints avulsos. O material bruto fica em `referencias/` e **não vai para o repositório** (está no `.gitignore`).

- `referencias/video_pedido.MP4`: 39 s, 20 quadros extraídos (`pedido_01` a `pedido_20`).
- `referencias/video_comer_fora.MP4`: 31 s, 16 quadros extraídos (`comer_fora_01` a `comer_fora_16`).
- `referencias/prints/`: 16 prints (`IMG_1073` a `IMG_1091`).
- `referencias/video_finalizacao.MP4`: 35 s, 17 quadros (`finalizacao_01` a `finalizacao_17`). Sacola, cupons, pagamento e revisão de outro pedido.
- `referencias/video_acompanhamento.MP4`: 14 s, 7 quadros (`acompanhamento_01` a `acompanhamento_07`). Pedido confirmado e tela de acompanhamento.
- `referencias/prints/checkin/`: 5 prints do fluxo de check-in no salão (1 a 5).

Os quadros foram reduzidos para 440 px de largura (o original tem 1320 x 2868), o que basta para estudar layout.

## Cuidados com dados reais

- **Os quadros `pedido_13`, `finalizacao_10` e `finalizacao_15` mostram um CPF real**, na linha "CPF na nota". Não usar esses quadros em nada, não copiar, não recortar.
- Alguns quadros de `finalizacao_` e `acompanhamento_` mostram telas de outros apps (banco, aviso de compartilhamento de tela). Não servem de referência.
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

### Finalização do pedido (vídeo novo)

- **Cartão de cupom em forma de tíquete:** borda arredondada, recortes semicirculares nas laterais e linha tracejada separando a regra ("Regras" com seta) da contagem ("1 disponível"). O cupom selecionado ganha borda preta e rádio preenchido. Cupons com vários usos mostram uma barra segmentada roxa.
- **Já existe cupom de reativação:** um dos cupons diz "25% off onde você não pede há 1 mês", com prazo "Acaba em 4h 01min". Ou seja, o app já mira quem sumiu de um restaurante, o que reforça a nossa prioridade para clientes com frequência em queda (seção 6.2).
- Faixa roxa clara de comemoração: "Uhuu! Você aproveitou um cupom exclusivo do Clube!".
- Entrega grátis aparece como "Grátis" em verde, com o valor antigo riscado. A barra fixa vira "Total com **entrega grátis**".
- Carregamento com ilustração de personagens e frases leves ("Revisando os itens do pedido na velocidade da luz...", "Por favor, aguarde") e uma linha verde de progresso.

### Pedido confirmado e acompanhamento (vídeo novo)

Era a tela que faltava, e é onde o convite vai aparecer.

1. **Notificação:** "Pedido confirmado. [Restaurante] já começou a preparar o pedido."
2. **Tela de acompanhamento:** mapa ocupando o topo, botões "Ajuda" (pílula branca) e chat no canto. Cartão branco flutuante com o status em destaque ("Seu pedido está sendo preparado"), barra de progresso em segmentos verdes e "Previsão de entrega: 20:41 - 20:51" com seta para expandir.
3. **Abaixo do status, uma pilha de cartões brancos:** resumo do pedido (logo, nome, "1 item · R$ 121,79 · forma de pagamento", endereço), um cartão de doação com valores em pílulas cinzas ("R$ 5", "R$ 7", "R$ 10", "Outro valor"), um carrossel **"Populares no pós-pedido"** (itens com desconto de outra vertical), banners de ofertas e uma linha de pontos de programa parceiro.
4. **Histórico do pedido:** folha de baixo com linha do tempo vertical verde ("Pedido feito 19:58", "Pedido confirmado e sendo preparado 19:58", "Previsão de entrega" em cinza).

Leitura importante: **o app já usa o espaço pós-pedido para oferecer outras coisas** (outra vertical, doação, parceiros). O convite pro salão entra como mais um cartão nessa pilha, logo abaixo do resumo do pedido, sem atrapalhar o acompanhamento. Isso confirma a decisão de mostrar o convite só depois do pedido confirmado.

### Check-in no salão (prints novos)

1. **Tela de benefício:** fundo escuro desfocado (a foto do restaurante borrada), título "Benefícios pra você" e a frase "Faça o check-in para ativar o benefício e aproveitar". No centro, **um cartão em forma de tíquete** (recortes nas laterais): foto no topo, logo + nome do restaurante + distância ("595 m"), título do benefício, subtítulo curto e um bloco **"Recado do [restaurante]"** com a mensagem do dono. Embaixo, botão branco em pílula "Continuar" e o link "Ver as promoções".
2. **Cadastro:** folha de baixo "Complete seu cadastro" pedindo CPF e data de nascimento, com **uma única caixa de termos já marcada** e o botão "Check-in" desabilitado até preencher.
3. **Sucesso:** fundo desfocado, selo vermelho de adesivo (com a pontinha dobrada) no centro, "Check-in feito com sucesso" pequeno e "Você desbloqueou uma recompensa!" grande, botão branco "Ver recompensa".
4. **Lista de cupons:** cartões brancos dentro de uma moldura cinza, com foto do produto à esquerda, pílula rosa clara com texto vermelho **"Só no Comer Fora"**, nome do produto, preço, botão cinza "Usar agora" e, no rodapé cinza, "Código: XXXXX".

Leituras importantes:

- O bloco **"Recado do restaurante"** é um lugar natural para o texto gerado pela IA (seção 7.2/7.3), com o dono como autor.
- ~~O check-in real pede um consentimento só, já marcado, junto com CPF.~~ **Corrigido em 13/12/2026:** a folha "Complete seu cadastro" (CPF e data de nascimento) é do **programa de fidelidade de uma rede**, não do check-in do Comer Fora. No restaurante independente o check-in não pede CPF (veja "Os dois fluxos de check-in", abaixo).
- O padrão visual do check-in é **escuro e imersivo**, diferente do resto do app (branco). É um momento de "celebração".

## Tom dos textos

Não existe guia público de tom de voz do iFood (pesquisado em 11/12/2026; as vagas de UX Writing citam um "Content Guide" interno). Este guia foi montado a partir dos textos das telas gravadas.

### Como o app fala

- **Títulos de seção são expressões curtas, quase sempre sem verbo:** "Benefícios pra você", "Perto de você", "Peça também", "Resumo de valores", "O que você pode aproveitar", "Populares no pós-pedido", "Itens adicionados".
- **"Pra" e "você", sempre.** Nunca "para o senhor", nunca terceira pessoa.
- **Benefício é uma fórmula fixa, não uma frase:** "2 por 1", "Leve 2, pague 1", "Ganhe cortesia", "Doce grátis", "Ofertas a R$1", "Desconto no Local".
- **Benefício é apresentado como presente, nunca como comparação:** "Clube: presente de até R$ 10", "Cupom aplicado", "Grátis" (em verde, com o valor antigo riscado só na taxa de entrega). O app **nunca** compara um canal com outro nem diz que algo "sai mais caro".
- **Condição em linguagem de fato, curta:** "25% off onde você não pede há 1 mês", "Acaba em 4h 01min", "1 disponível", "Válido até 25/12". Os detalhes ficam escondidos em "Regras ▾".
- **Botão é um verbo, no máximo duas palavras:** "Continuar", "Reservar", "Check-in", "Usar agora", "Ver recompensa", "Salvar benefício", "Fazer pedido".
- **Humor leve só em espera e comemoração:** "Revisando os itens do pedido na velocidade da luz...", "Validando seu pagamento bem rapidinho...", "Uhuu! Você aproveitou um cupom exclusivo do Clube!", "Chegou, sentou, comeu: Reserve mesa direto no iFood", "Você desbloqueou uma recompensa!".
- **Nada de parágrafo explicando.** A tela mostra; o texto só nomeia.

### O que evitar (texto "com cara de IA")

- Frases que explicam o raciocínio ("Você pede daqui toda semana e mora a 1,2 km, então...").
- Títulos em forma de pergunta retórica ("Que tal conhecer o salão?").
- Comparar com o delivery de forma negativa ("R$ 20,98 a menos", preço do delivery riscado).
- Excesso de exclamação, travessões e palavras como "incrível", "exclusivo", "especial" juntas.

## Estética: o que faz parecer iFood e o que parece IA

**Parece iFood:**
- Fundo branco, texto quase preto, cinza `#F2F2F2` para separar. Quase nenhuma cor.
- **Foto de comida grande** é o que dá cor à tela. Sem gradientes.
- Vermelho só na marca e na ação do delivery; preto na ação do Comer Fora; verde só para "Grátis", selos e "Aberto agora"; roxo só para o Clube.
- Hierarquia pelo peso e tamanho da fonte, não por caixas coloridas.
- Divisores finos e listas simples; cartão só quando precisa.

**Parece IA (evitar):**
- Ícone de brilho (✨) espalhado pela tela. **Exceção decidida pelo Samuel:** no copiloto, o ícone de brilho numa bolinha roxa marca a sugestão da IA e o botão "Analisar meu salão" (uma vez cada).
- Gradientes coloridos no lugar de foto.
- Vários blocos de cor (verde, vermelho, cinza) lado a lado com números grandes.
- Muitos selos em pílula na mesma tela.
- Tudo dentro de cartões com cantos muito arredondados e sombra.

## O Comer Fora real (pesquisa de 11/12/2026)

- Nome usado nas matérias: "iFood para Comer Fora" ou "iFood Pra Comer Fora". No app: "ifood pra comer fora".
- O check-in "ativa a oferta" (descontos na conta, cashback, 2 por 1). O botão é "Fazer check-in".
- Segundo uma matéria de 11/2026, o produto já tem **ofertas para a primeira visita** e **cartela de selos digital**, e dá ao restaurante dados de frequência de visitas, pedidos do último ano e pratos preferidos. O que **não** aparece nas matérias: convite a partir do delivery, foco em horário ocioso e grupo de controle. É aí que este case se diferencia.
- Fontes: [Canaltech](https://canaltech.com.br/apps/alem-do-delivery-ifood-vai-oferecer-desconto-para-visitar-restaurantes/), [Diário do Rio](https://diariodorio.com/rio-de-janeiro/2026/11/12/ifood-lanca-no-rio-aplicativo-de-descontos-para-quem-prefere-comer-fora.html).

## O que não aparece nas referências (lacunas)

- ~~Tela de acompanhamento do pedido~~ e ~~fluxo de check-in~~: cobertos pelos vídeos e prints novos.
- **Check-in por QR da mesa.** O check-in real é feito pelo botão na página do restaurante; não vimos leitura de QR. Vamos desenhar a leitura do QR reaproveitando as telas de benefício, sucesso e cupom acima.
- **Telas do lado do restaurante** (portal do parceiro). Vamos usar o mesmo vocabulário visual em versão de computador.

## Como aplicar no protótipo

- Tokens de cor acima como variáveis do Tailwind.
- Moldura de celular com largura de 390 px para as telas do cliente.
- Convite pós-pedido: mais um cartão branco na pilha da tela de acompanhamento, logo abaixo do resumo do pedido, com selo e a comparação no formato do "Resumo de valores".
- Convite salvo e check-in: cartão em forma de tíquete (recortes laterais), fundo escuro desfocado, selo de adesivo vermelho no sucesso e pílula "Só no Comer Fora".
- Botões do lado Comer Fora em preto; vermelho fica para marca, destaques e o mundo do delivery.
- Fotos de restaurantes substituídas por ilustrações simples ou blocos de cor com ícone, já que não podemos usar fotos reais.

## Revisão de 13/12/2026: por que o protótipo ficou com "cara de IA"

O Samuel achou que as telas da v1 pareciam feitas por IA, sem a identidade do iFood. Revendo os quadros e prints, as observações acima estavam certas; o problema foi **não aplicá-las**. O que a v1 errou, tela por tela:

| Na v1 | O que a referência mostra | Como corrigir na v2 |
| --- | --- | --- |
| Botões "Demo: ..." tracejados e selos "escrito pela IA" dentro do celular | O app nunca fala de si mesmo | Tudo isso vai para o painel **Bastidores**, fora do celular |
| Fluxo começava na sacola, com um botão "Pedir de novo" | Início, loja, item, sacola, entrega, pagamento, revisão, carregando, acompanhamento | Fluxo completo, enxuto e pré-preenchido |
| Convite com título "Lucas, venha conhecer nosso salão" e texto explicando o porquê | Cartões da tela de acompanhamento nomeiam, não explicam ("Populares no pós-pedido") | Título curto, foto grande, fórmula do benefício ("2 por 1 no salão"), um botão |
| Check-in em tela branca com círculo verde | Fundo escuro desfocado, cartão em forma de tíquete, selo vermelho de adesivo, "Você desbloqueou uma recompensa!" e pílula branca | Copiar a estrutura do check-in real |
| Desconto aplicado com "mostre esta tela ao atendente" | Lista "Cupons" com foto, pílula "Só no Comer Fora", "Usar agora" e "Código: XXXXXX" | Cupom com código, em "Meus cupons" |
| Cartões grandes, cantos muito redondos, muito espaço e muitos blocos de cor | Densidade: listas com divisórias finas, cinza `#F2F2F2` separando seções, foto de comida dando cor | Reduzir cartões e espaçamento; foto no lugar de bloco colorido |
| Botões vermelhos também no mundo Comer Fora | Delivery é vermelho; Comer Fora é **preto** ("Check-in", "Salvar benefício"), com "Avaliar" em cinza ao lado | Separar as duas cores por mundo |

### Detalhes a reproduzir na v2

- **Cabeçalhos de tela:** título em caixa alta, pequeno e centralizado ("SACOLA", "CUPONS"), seta ou chevron à esquerda, ação em vermelho à direita ("Limpar").
- **Barra fixa de rodapé no delivery:** à esquerda "Total com a entrega" pequeno e o valor em negrito com "/ 1 item"; à direita o botão vermelho ("Ver sacola", "Continuar", "Revisar pedido · R$ ...").
- **Montagem do item:** cabeçalho de grupo em cinza claro com título, "Escolha 1 opção" e pílula preta "Obrigatório", que vira verde "Concluído". Opções com rádio à direita e preço "+ R$ 8,50" abaixo do nome.
- **Loja:** foto de capa ocupando o topo, logo redondo sobreposto à folha branca, nome com seta, linha de nota "★ 4,8 (1,3 mil avaliações)" e a linha "Padrão · 27-42 min · R$ 14,99".
- **Revise o seu pedido:** folha de baixo com linhas de ícone (entrega, endereço, cupom, pagamento), botão vermelho "Fazer pedido" e link vermelho "Alterar pedido".
- **Comer Fora, página do restaurante:** "594 m · Sorvetes · $$", "Aberto agora · 10:00-21:30" em verde, botão cinza "Como chegar", abas sublinhadas, cartão do benefício com etiquetas ("Todos os dias", "Dia e Noite").
- **Etiquetas de benefício nas fotos:** pílula verde clara com texto verde escuro ("2 por 1", "Cortesia") no canto superior esquerdo da foto.

### Fotos

Fotos de comida e de salão são o que dá cor ao app real. Usar fotos de banco de imagens com licença livre (massas, vinho, salão de cantina), nunca de restaurantes reais, e nada de gradiente no lugar de foto.

## Os dois fluxos de check-in (vídeo de 12/12/2026)

`referencias/video_checkin_fluxos.MP4`, 93 s. Mostra dois restaurantes reais (não usar nomes, logos nem fotos).

### Fluxo A: restaurante independente (2 por 1 e cartela)

1. Página do restaurante, barra "Avaliar" e "Check-in".
2. Fundo escuro desfocado, "Faça o check-in e junte selos para ganhar!". Cartão branco com logo e distância, **selos numerados em círculos** (o último é um presente) e a lista "Recompensas" ("Faltam 6 selos"). O cartão gira e mostra o prêmio com foto. Botão em pílula branca "Fazer check-in" e o link "Ver detalhes e regras".
3. **GPS:** folha "Parece que você não está no restaurante!" com "Fechar" e "Confirmar localização". Longe de verdade: "Você está a 1,3 km de distância do restaurante. Chegue até lá para usar seu benefício", com "Como chegar".
4. **Sucesso:** "Continue acumulando selos pra ganhar recompensas!". Cartela com o primeiro selo preenchido pelo **logo do restaurante**, "Cartela válida até 12/03/2027" (3 meses), "Ver recompensas" e o botão "Ver benefício no perfil".
5. **Perfil:** "Olá, [nome]", "Explorar restaurantes", números de Visitas, Reservas e Avaliações, "O que te espera" (o benefício) e "Seus restaurantes" com "1 de 6 selos" em pontinhos e "Avalie sua visita".
6. **Uso do benefício:** "Mostre a tela ao atendente, pra validar regras". Tíquete com foto, logo, "Leve 2, pague 1", etiqueta verde **"Check-in realizado"**, etiquetas "Todos os dias" e "Dia e Noite", e o "Recado do restaurante". Embaixo, uma pílula desabilitada "✓ Check-in realizado". **Sem código e sem CPF.**
7. Na página do restaurante, o benefício fica cinza com a etiqueta **"Utilizou em 12/12"**.

### Fluxo B: rede com programa próprio (cupons de marca)

1. Check-in e GPS iguais ao fluxo A.
2. "Você desbloqueou uma recompensa!", depois "Escolher cupom".
3. Lista de cupons com "Só no Comer Fora", preço, "Usar agora" e "Código: XXXXX".
4. "Usar agora" abre uma folha: **"Informe o seu CPF e o código abaixo"**, com o código grande e um QR Code. Nas regras: uso único por CPF e cadastro obrigatório no programa de fidelidade da rede.

### O que muda no protótipo

- A Cantina Nonna Rosa é independente: segue o **fluxo A**. Saem o cupom com código e "Meus cupons".
- O CPF não entra. No fluxo A o app real não pede, e coletar seria dado a mais.
- Outros detalhes úteis: o banner da categoria diz "2 por 1 pra sair com alguém", e o perfil tem o balão "Ainda não foi comer fora com iFood? Tem desconto, 2 por 1 e cortesia, tudo isso sem assinatura!".
