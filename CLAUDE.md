# Convite pro Salão: plano de construção do case iFood Comer Fora (v2)

Este arquivo é o guia do projeto. Leia tudo antes de começar e volte a ele sempre que tiver dúvida. Ele foi escrito pelo Samuel, candidato ao programa GenAI 2027 do iFood na trilha AI Builder, para orientar você, Claude Code, na construção do case.

Nome do produto: **Convite pro Salão**.

> **Versão 2 (13/12/2026).** A versão 1 (no histórico do Git) foi construída e publicada inteira (Etapas 0 a 7). Depois, aprofundamos a análise do Comer Fora real (página para consumidores, blog de parceiros e prints do app) e mudamos a estratégia: o produto deixa de criar um desconto próprio e passa a ser **o canal que leva as ofertas reais do Comer Fora até quem já pede delivery**. A virada está registrada em `docs/DECISOES.md`. A Fase 2 (seção 12) reaproveita a maior parte do que já existe.

---

## 1. Como trabalhar comigo

Siga estas regras durante todo o projeto:

1. Fale comigo sempre em português do Brasil, com linguagem simples e direta.
2. Trabalhe por etapas, na ordem da seção 12. Ao fim de cada etapa, pare, me mostre o resultado e espere minha aprovação antes de seguir.
3. Antes de escrever código em uma etapa nova, me apresente um plano curto com o que vai fazer.
4. Se algo neste arquivo estiver confuso ou contraditório, me pergunte. Não invente uma regra de negócio por conta própria.
5. Mantenha dois arquivos de registro, porque eles vão virar o slide do processo:
   - `docs/DECISOES.md`: cada decisão importante, com data, o que foi decidido e por quê.
   - `docs/PROMPTS.md`: cada versão dos prompts de IA do produto, o que mudou e por qual motivo.
6. Faça commits pequenos e com mensagens claras em português. Push só quando eu pedir (o push publica na Vercel).
7. Nunca coloque chaves, senhas ou tokens no código. Use variáveis de ambiente e um arquivo `.env.example` sem valores reais.

---

## 2. Contexto do case

O iFood pediu uma solução que alavanque o **iFood pra Comer Fora**: a parte do app para quem sai para comer.

### Como o Comer Fora funciona de verdade

Fontes: página para consumidores (ifood.com.br/comer-fora), post do blog de parceiros (blog-parceiros.ifood.com.br/comer-fora) e prints do app.

- **Atrair:** o restaurante aparece na aba Comer Fora com uma **oferta 2 por 1 na primeira visita**. Também existem cortesia ("Ganhe cortesia") e doce grátis.
- **Salvar e ir:** o cliente salva o benefício na carteira do app e decide quando ir.
- **Check-in:** pelo app, na página do restaurante (o app confere o **GPS** e avisa "Parece que você não está no restaurante"), ou pelo **QR Code fixo** do display da mesa ou do balcão. Quem escaneia o QR já sentado não gasta a oferta de primeira visita; a jornada de fidelidade ganha destaque.
- **Pagar, em restaurante independente:** depois do check-in, o app mostra **"Mostre a tela ao atendente"** com o benefício e a etiqueta "Check-in realizado". O atendente confere e aplica na conta. Sem código e sem integração com o caixa. Depois, o benefício aparece como "Utilizou em dd/mm".
- **Pagar, em rede com programa próprio:** o app mostra uma lista de cupons com código, e no uso pede **"Informe o seu CPF e o código"**, porque o cupom é do programa de fidelidade da rede. **Este case usa o fluxo do restaurante independente.**
- **Fidelizar:** **cartela de selos digital** (um selo por check-in; prêmio liberado na visita do último selo) e **CRM 1:1** para o restaurante falar com o cliente.
- **Antifraude:** a equipe confere data e horário do check-in. Existe uma **palavra-chave do dia**, de adesão opcional.
- **Para o restaurante:** kit de materiais com displays e QR (chega em 5 a 7 dias), sem comissão no salão, só mensalidade (3 primeiros meses isentos, depois R$ 99).
- Aquisição e fidelidade ficam numa campanha só: o 2 por 1 e a cartela estão sempre ligados.

### O que será avaliado

- **Diagnóstico do problema:** para quem resolvemos, qual é a dor e como medimos sucesso.
- **Solução funcionando:** o fluxo roda do começo ao fim, em um link público, sem depender do Samuel.
- **Profundidade da construção:** interface, lógica, dados e IA trabalhando juntos.
- **Visão de negócio:** que resultado a solução gera para o iFood e para quem usa.
- **Domínio da solução:** o Samuel precisa explicar e mudar qualquer parte na hora.

### Regras obrigatórias do case

- Usar apenas dados fictícios criados por nós. Nenhum dado interno do iFood e nenhum dado pessoal real.
- A IA deve estar onde faz sentido. Uma conversa com IA, sozinha, não é um produto.
- Precisa ter interface, lógica e dados guardados.

### Números

**Do briefing** (fictícios, fornecidos pelo iFood; cite como "segundo o briefing"):

| Número | O que significa |
| --- | --- |
| 2,5 mi para 5 mi até 2028 | Meta de usuários ativos do Comer Fora |
| 65 milhões | Usuários do iFood hoje |
| 400 mil | Restaurantes parceiros |
| 75% | Dos parceiros operam só com delivery |
| 20% | Dos restaurantes ativos divulgam o Comer Fora no salão |
| +500 mil | Reservas de mesa por mês |
| Até 30 min | Redução máxima no tempo de espera em filas |
| +15% | Faturamento dos restaurantes nos primeiros testes do totem |
| 50% | Dos usuários aceitaram compartilhar o telefone no totem |

**Públicos** (cite a fonte):

| Número | Fonte | Cuidado |
| --- | --- | --- |
| Comer Fora lançado em 29/04/2026, com a compra da Get In | Exame | |
| Mais de 50 cidades, com investimento na Tagme | Central do Varejo | |
| Menos de 45% dos restaurantes oferecem reserva de mesa | Exame | |
| Sem comissão no salão, mensalidade de R$ 99 após 3 meses | Blog de parceiros do iFood | Conferido no PDF do blog |
| 63% de quem usou no Rio voltou em menos de um mês | Jornal Agito (imprensa regional) | Citar "segundo o iFood, via imprensa" |
| 78% usam a mesma cozinha para salão e delivery; 33% operam no limite no pico | Abrasel | |
| Só 42% dos restaurantes operaram com lucro em julho de 2026 | Abrasel | |
| 38% dos consumidores usam promoções e cupons para economizar | Diário do Comércio | |

---

## 3. O problema e a ideia central

### O problema

- **O Comer Fora é pouco conhecido.** São 2,5 milhões de usuários ativos contra 65 milhões no iFood (segundo o briefing). A oferta existe, mas fica numa aba que a pessoa precisa ir procurar. Nos vídeos que o Samuel assistiu, as pessoas não sabiam que o programa existia.
- **O restaurante não divulga.** Só 20% divulgam no salão (segundo o briefing). E o salão fica vazio em alguns dias e horários, enquanto lota em outros.
- **Mandar gente no pico prejudica o restaurante:** 78% usam a mesma cozinha para salão e delivery, e 33% já operam no limite no pico (Abrasel).
- **A margem é apertada:** só 42% dos restaurantes tiveram lucro em julho de 2026 (Abrasel). Desconto à toa não é opção.

### A ideia central

O iFood é o único que sabe, ao mesmo tempo, **quem pede delivery de qual restaurante, com que frequência e de onde**. O Convite pro Salão usa isso para virar o **canal de aquisição do Comer Fora dentro do delivery**:

1. **O restaurante**, com um copiloto de IA, descobre os horários vazios do salão e monta a campanha do Comer Fora: o 2 por 1 da primeira visita, um bônus para o horário tranquilo e a cartela de selos. Tudo dentro da margem.
2. **O cliente**, depois de fazer um pedido de delivery, vê um convite na tela de acompanhamento: o restaurante de que ele já gosta tem 2 por 1 no salão, e na terça à noite ainda ganha um bônus.
3. **O cliente salva o benefício**, vai ao salão, faz check-in pelo QR fixo da mesa (com a palavra do dia, se o restaurante usa), mostra a tela ao atendente e ganha o primeiro selo da cartela.
4. **O restaurante e o iFood** acompanham o resultado comparando quem recebeu o convite com um grupo de controle.

A frase do case: **"Para dobrar os usuários ativos do Comer Fora, o caminho mais barato é a base de delivery que o iFood já tem. O Convite pro Salão converte quem já pede de um restaurante em visitante do salão, no horário em que esse restaurante tem mesa sobrando, usando as ofertas que o Comer Fora já tem."**

### Por que depois do pedido

- A tela de acompanhamento é atenção de graça: a pessoa fica nela de 30 a 50 minutos.
- O pedido de hoje já foi pago: o convite não atrapalha a venda nem a comissão do delivery. O convite é para outro dia.
- A confiança já existe: o cliente conhece a comida.

### Decisões importantes, e por quê

- **Não inventamos benefício.** Usamos só mecânicas do Comer Fora real: 2 por 1, cortesia, cartela de selos e "Mostre a tela ao atendente".
- **O convite aparece depois do pedido confirmado, nunca antes.**
- **Quem decide oferta, horário e quem recebe é uma regra fixa no código, não a IA.** A IA ajuda a analisar, sugerir e escrever.
- **Sempre existe um grupo de controle.** É assim que provamos que o convite gera visitas novas e que o delivery não cai.

---

## 4. Para quem é

| Persona | Quem é | O que quer |
| --- | --- | --- |
| Dona Márcia, dona de restaurante | Dona da **Cantina Nonna Rosa**, cantina italiana com salão de 40 lugares em Osasco. Já está no Comer Fora, mas quase não divulga. Usa o iFood para delivery. | Encher o salão nos dias fracos sem dar desconto à toa e sem atrasar o delivery no pico. Não tem tempo para planejar marketing. |
| Lucas, cliente frequente | Pede a lasanha da Nonna Rosa quase toda semana. Mora a 1,2 km. Nunca foi ao salão e não conhece o Comer Fora. | Comer bem e economizar. Topa sair de casa se valer a pena, de preferência acompanhado. |
| Avaliador do iFood | Gestor que vai testar o link. | Entender o produto em poucos minutos, usar do começo ao fim e ver números que fazem sentido. |

Por que uma cantina e não uma pizzaria: pizza é comida de delivery, chega bem em 30 minutos. Massa fresca, vinho e ambiente são melhores à mesa. O convite ganha um motivo além do preço.

---

## 5. Stack técnica

Sem mudança em relação à v1:

| Peça | Escolha |
| --- | --- |
| Aplicação | Next.js 16 (App Router) com TypeScript |
| Estilo | Tailwind CSS 4 |
| Banco de dados | Supabase (Postgres), migrations versionadas, RLS ligado sem políticas |
| IA no produto | Claude pela Vercel AI Gateway (`AI_GATEWAY_API_KEY`, `AI_MODEL`), SDK oficial da Anthropic |
| QR Code | Biblioteca `qrcode` |
| Validação | `zod` |
| Testes | Vitest |
| Deploy | Vercel (região São Paulo) |

Variáveis de ambiente: veja `.env.example`. Toda chamada à IA e ao banco acontece no servidor.

---

## 6. Regras de negócio

Tudo aqui é código determinístico, testável e sem IA, em `lib/regras/`, com testes automáticos. Todos os números ficam em `lib/regras/config.ts`, para o Samuel mudar na hora durante a apresentação.

### 6.1 Horário tranquilo (ocioso)

- Uma hora é **ociosa** quando a ocupação média do salão naquele dia da semana e hora é menor que **40%**.
- Uma hora é **pico** quando a ocupação média é maior ou igual a **75%**.
- Uma faixa só é ociosa se cada hora dela estiver abaixo de 40%.
- Os **horários do convite** da campanha só podem ter horas ociosas.

### 6.2 Quem recebe o convite depois do pedido

Condições comuns (todas verdadeiras):

1. O cliente está no **grupo de teste** (6.6).
2. O pedido atual já foi **confirmado**.
3. O restaurante participa do Comer Fora, tem salão e uma **campanha ativa**.
4. O cliente fez pelo menos **2 pedidos de delivery** desse restaurante nos últimos **60 dias**.
5. A distância entre o cliente e o restaurante é de no máximo **3 km**.
6. Existe pelo menos um **horário do convite** nos próximos **7 dias**.
7. O cliente não recebeu nenhum convite nos últimos **7 dias**.
8. O restaurante ainda não atingiu o **limite diário de convites** da campanha.

Dois tipos de convite, pelo histórico do cliente **no salão** (não no delivery):

| Tipo | Quem | O que o convite oferece |
| --- | --- | --- |
| **Primeira visita** | Nunca fez check-in neste restaurante | 2 por 1 na primeira visita + bônus do horário tranquilo |
| **Volta** | Já fez check-in, a cartela não está completa e não visita há pelo menos **21 dias** | Lembrete da cartela ("faltam 2 selos") + bônus do horário tranquilo |

**Prioridade**, quando houver mais elegíveis que convites: primeiro "primeira visita", depois "volta". Dentro de cada tipo, primeiro quem tem **frequência de delivery em queda** (pediu menos nos últimos 30 dias que nos 30 anteriores), porque para ele a alternativa ao salão não é pedir mais delivery, é sumir do app.

### 6.3 Ofertas da campanha

O restaurante monta a campanha (o copiloto sugere, 7.1). Ela tem:

- **Horários do convite:** dias e faixa de hora, só ociosos (6.1).
- **2 por 1 da primeira visita:** um prato principal do cardápio. Vale **uma vez por cliente por restaurante**. O restaurante escolhe se vale **só nos horários do convite** (padrão) ou em qualquer horário ("regra da casa").
- **Bônus do horário tranquilo:** vale só nos horários do convite. O restaurante escolhe um:
  - **cortesia:** um item do cardápio (bebida, entrada ou sobremesa) grátis na compra de um prato principal; ou
  - **selo em dobro:** o check-in no horário tranquilo vale 2 selos.
- **Cartela de selos:** número de selos (padrão **5**) e o prêmio (um item do cardápio). Um selo por check-in, no máximo um check-in com selo por dia por restaurante. O prêmio é liberado na visita do último selo e usado na hora.
- **Limite diário** de convites e **teto diário** de benefícios usados.

**Trava de margem** (bloqueia a campanha com mensagem clara se falhar), para uma mesa de 2 pessoas:

- `ticket` = ticket médio da mesa no salão; `custo` = custo médio da mesa.
- **2 por 1:** margem = (ticket − preço do prato grátis − custo) ÷ (ticket − preço do prato grátis).
- **Cortesia:** margem = (ticket − custo − custo do item da cortesia) ÷ ticket.
- **Selo em dobro:** custo do prêmio ÷ número de selos, por visita.
- A margem de cada oferta tem de ficar **acima da margem mínima** do restaurante. A IA pode sugerir itens e números, mas o validador sempre confere e mostra o que ajustou.

### 6.4 Comparação no convite

No detalhe do convite, mostre o que a pessoa leva, sem falar mal do delivery (o app nunca compara canais de forma negativa):

- **Seu pedido de hoje:** o item favorito e o total pago com entrega.
- **No salão, com o 2 por 1:** dois pratos pelo preço de um, no cardápio do salão.

Exemplo: "Hoje: 1 lasanha, R$ 73,88 com entrega. No salão: 2 lasanhas por R$ 59,90."

### 6.5 Check-in e uso dos benefícios (antifraude)

- **Duas portas de check-in:** o **QR fixo** do display da mesa (assinado com HMAC do id da mesa e `QR_SECRET`, impresso uma vez só), que já prova a presença, e o botão **"Check-in"** na página do restaurante, que confere a **distância pelo GPS** (simulado na demo). Longe demais (mais de **300 m**), o app avisa "Chegue até lá para usar seu benefício".
- **Palavra do dia** (opcional por restaurante; ligada na Nonna Rosa): o atendente fala, o cliente digita. Muda todo dia, é diferente por restaurante, aceita maiúsculas e acentos. Tentativas limitadas.
- **Uso do benefício:** depois do check-in, a tela "Mostre a tela ao atendente" mostra o benefício, a etiqueta "Check-in realizado" e a data e hora do check-in. O atendente confere data e horário (como orienta o iFood) e aplica na conta. Cada uso fica registrado no banco, e na página do restaurante o benefício passa a mostrar "Utilizou em dd/mm".
- 2 por 1: uma vez por cliente por restaurante. Bônus: uma vez por dia. Prêmio da cartela: uma vez por cartela completa.
- O restaurante tem um **teto diário** de benefícios usados.
- Se o mesmo aparelho fizer check-in em mais de **3 contas** no mesmo dia, marque como **suspeito** e mostre no painel (sem bloquear).
- Quem chega **sem convite** (escaneou o QR já sentado): faz check-in, ganha o selo e um convite de volta para um horário tranquilo. **Não gasta o 2 por 1**, porque já decidiu vir.

### 6.6 Grupo de controle

- Cada cliente é sorteado uma vez: **80% no grupo de teste** e **20% no grupo de controle**.
- Clientes do controle nunca recebem o convite, mas continuam sendo medidos (eles ainda podem achar o Comer Fora sozinhos).
- O painel de resultados sempre compara os dois grupos.

### 6.7 Consentimento (LGPD)

- No check-in, dois consentimentos separados e **nenhum pré-marcado**:
  1. Obrigatório para usar o benefício: registrar a visita.
  2. Opcional: receber ofertas do restaurante (CRM).
- O benefício **nunca depende** do consentimento opcional. Não pedimos CPF: no restaurante independente o app real também não pede (o CPF só aparece nos cupons de rede, que usam o programa de fidelidade da própria rede). Os dois consentimentos são uma melhoria nossa: no fluxo real eles não aparecem.
- Guarde a versão do texto e a data de aceite.

---

## 7. Onde a IA entra

Em todas as funções:

- A resposta volta em **JSON**, validado com `zod` e por uma **conferência de conteúdo** (valores, dias, horários e itens têm de bater com a campanha).
- Se for inválida, tenta **uma** vez de novo, recebendo os erros. Se falhar de novo, usa o **texto padrão** e registra no log.
- Nenhum número da IA é usado sem passar pelo validador das regras.
- Toda chamada vai para `ai_logs`, com a versão do prompt. Prompts versionados em `prompts/`.
- Limite de chamadas por visitante, por IP e no total.

### 7.1 Copiloto da campanha

**Quando:** o restaurante clica em "Analisar meu salão".
**Entrada:** ocupação por dia e hora, ticket e custo médios da mesa, margem mínima, cardápio (preço e custo de cada item), número de clientes de delivery próximos (primeira visita e volta).
**Saída:** até 3 faixas ociosas; a campanha sugerida (horários do convite, prato do 2 por 1, tipo e item do bônus, selos e prêmio da cartela, limite diário); e uma explicação simples, em até 3 frases, de por que essas escolhas (por exemplo: "tiramisù custa R$ 6 e cabe na margem; selo em dobro custa menos, mas puxa menos a primeira visita"). O prêmio da cartela deve ser diferente do item da cortesia, de preferência um item que só existe no salão.
O restaurante edita tudo, vê cada regra conferida (verde ou vermelho) e aprova. Nada vai ao ar sem aprovação.

### 7.2 Materiais do salão

**Quando:** depois que o restaurante aprova a campanha.
O display impresso da mesa vem no kit do iFood e é fixo: não é gerado pela IA. A IA escreve:

- **Roteiro do garçom:** até 3 frases, 15 segundos de fala; lembra a palavra do dia, se o restaurante usa.
- **Recado do restaurante:** até 140 caracteres, assinado pela Dona Márcia. Aparece no cartão do benefício no check-in (como no app real).
- **Mensagem do CRM 1:1:** até 160 caracteres, para clientes que vieram uma vez e não voltaram. A Dona Márcia revisa antes de enviar.

Validação: qualquer valor, dia, horário ou item que não bata com a campanha descarta o texto.

### 7.3 Mensagem do convite

**Quando:** o convite aparece depois do pedido.
**Entrada:** primeiro nome fictício, prato favorito, restaurante, tipo de convite, oferta e horários já validados.
**Saída:** título com até 40 caracteres e texto com até 120.
**Tom:** o do app (veja `docs/REFERENCIAS.md`): nomeia, não explica. Nada de "vimos que você pede toda semana". Sem pressão ("corra", "última chance"). Cache por cliente e campanha.

### 7.4 Resumo semanal

**Quando:** no topo da tela de resultados, gerado sozinho e guardado; botão "Resumir de novo".
**Saída:** até 3 frases, **um ajuste** de uma lista fechada (cartela de selos, limite de convites, limite de benefícios, bônus, um dia a mais ou a menos) com o motivo, e a **estimativa** do efeito numa métrica. A IA não calcula os números do painel nem a margem: recebe prontos. A estimativa é um palpite com a etiqueta "estimativa da IA"; o código confere o ajuste com as regras do copiloto e a estimativa com limites de plausibilidade. O restaurante aceita ou ajusta no copiloto (decisão de 12/12 em `docs/DECISOES.md`).

---

## 8. Dados

### 8.1 Tabelas

Mantêm-se as da v1 (`restaurants`, `tables`, `occupancy`, `customers`, `delivery_orders`, `campaigns`, `invites`, `checkins`, `redemptions`, `consents`, `ai_logs`, `elegiveis`, `limites`), com estas mudanças:

| Tabela | Mudança |
| --- | --- |
| `restaurants` | + `participa_comer_fora`, `usa_palavra_do_dia`, `ticket_mesa`, `custo_mesa`, foto de capa e logo fictícios |
| `menu_items` (nova) | id, restaurant_id, nome, descrição, categoria (prato, bebida, entrada, sobremesa), preço no delivery, preço no salão, custo, foto |
| `campaigns` | troca `desconto_reais` por: `item_2por1`, `dois_por_um_so_no_horario`, `bonus_tipo` (cortesia ou selo_dobro), `bonus_item`, `selos_cartela`, `premio_item`, `teto_diario` |
| `invites` | + `tipo` (primeira_visita ou volta) |
| `benefit_uses` (nova) | id, customer_id, restaurant_id, campaign_id, checkin_id, tipo (dois_por_um, cortesia, premio), item, usado_em. Registra cada benefício mostrado ao atendente |
| `stamps` (nova) | id, customer_id, restaurant_id, checkin_id, quantidade (1 ou 2), criado_em |
| `redemptions` | substituída por `benefit_uses` |
| `stamp_cards` (nova) | id, customer_id, restaurant_id, campaign_id, selos_necessarios, valida_ate (3 meses), concluida_em |

### 8.2 Dados de exemplo (seed)

`npm run seed` apaga e recria tudo:

- 10 restaurantes fictícios em Osasco e região, categorias variadas. Restaurante principal: **Cantina Nonna Rosa** (italiana, 40 lugares), salão vazio na terça e na quarta à noite e no fim de tarde. Cardápio com 15 itens (massas, entradas, vinho em taça, sobremesas e uma pizza premium só do salão). Campanha de exemplo: 2 por 1 na lasanha, tiramisù de cortesia na terça e na quarta das 19h às 22h, cartela de 5 selos com a pizza de burrata e presunto cru de prêmio.
- Os clientes dos cenários (seção 9): Carla (cartela 2 de 5, 25 dias sem vir), Rafael (pede delivery, nunca recebeu convite) e Bia (grupo de controle).
- 4 semanas de ocupação por dia e hora, com picos na sexta e no sábado à noite e no almoço de semana.
- 600 clientes fictícios num raio de 5 km, 80% teste e 20% controle (eram 300; dobramos para o painel de resultados ter público, ver DECISOES de 12/12).
- 3 meses de pedidos de delivery, alguns clientes com frequência em queda.
- Alguns clientes com check-ins e selos anteriores (para o convite de "volta").
- **Lucas:** pede a lasanha toda semana, mora a 1,2 km, nunca fez check-in.

### 8.3 Simulador de resultados

Botão "Simular 4 semanas": gera convites, benefícios salvos, check-ins, benefícios usados, selos e visitas espontâneas no grupo de controle, com taxas configuráveis. **Todo número simulado aparece com a etiqueta "simulado"** no painel.

---

## 9. Telas

Visual: o app do iFood, seguindo `docs/REFERENCIAS.md` à risca. O cliente aparece numa moldura de celular; o restaurante, numa tela de computador.

Em todas as telas, a faixa no rodapé: "Protótipo de case para o processo seletivo GenAI. Dados fictícios. Não é um produto oficial do iFood." Sem o logo do iFood.

### Regra de ouro: app de um lado, bastidores do outro

- **Dentro do celular, só o que o app real mostraria.** Nenhum botão "Demo", nenhum selo "escrito pela IA", nenhum texto explicando o sistema.
- **Ao lado do celular, o painel "Bastidores"** mostra, a cada tela, o que o sistema decidiu e por quê. Por exemplo: "Regra 6.2: elegível, convite de primeira visita (4 pedidos em 60 dias, 1,2 km, grupo de teste, nunca fez check-in)" ou "IA escreveu o convite (prompt v3) e o código conferiu". Os atalhos da demo moram ali: relógio, "Recomeçar minha demo", "Ir ao salão", modo demo.
- No celular de verdade (tela pequena), os bastidores viram um botão flutuante que abre uma folha.

### Entrada

- **`/` Início:** explica o produto em 2 frases e oferece **três trilhas**, cada uma com o tempo estimado:
  - "Ver o produto em 3 minutos": o cenário 1 de ponta a ponta, com o roteiro guiado;
  - "Lado do restaurante em 2 minutos": copiloto, aprovar a campanha e materiais;
  - "Explorar cenários": a lista de cenários abaixo.

### Roteiro guiado

No topo do painel de bastidores, um cartão "Passo 3 de 9" com duas linhas: **Faça** (a ação, por exemplo "Toque no cartão Pra comer fora") e **Repare** (o ponto do case, por exemplo "o convite só apareceu depois do pedido confirmado"). O guia avança sozinho quando a pessoa faz a ação no celular e pode ser fechado. Ele fica fora do celular: a regra de ouro continua valendo. Serve também de roteiro para a apresentação (seção 14).

### Cenários

Seletor nos bastidores. Cada cenário cria a sua própria cópia de um cliente fictício por visitante (como o Lucas), então um testador não atrapalha o outro.

| Cenário | Cliente fictício | O que o testador vê | O que prova |
| --- | --- | --- | --- |
| 1. Primeira visita | Lucas, nunca fez check-in | Convite com 2 por 1 e bônus | O caminho principal |
| 2. Volta | Carla, 2 de 5 selos, 25 dias sem vir | Convite "faltam 3 selos" e bônus, sem 2 por 1 | Os dois tipos de convite (6.2) |
| 3. Chegou sem convite | Rafael, escaneia o QR já sentado | Check-in, selo e convite de volta; não gasta o 2 por 1 | Regra 6.5 e o QR fixo |
| 4. Não recebe convite | Bia, do grupo de controle | Acompanhamento sem o cartão; os bastidores dizem qual regra barrou | Grupo de controle (6.6) |
| 5. Horário de pico | Lucas, sexta 20h | 2 por 1 sem a cortesia | Bônus só no horário tranquilo |

Falhas testáveis por botão nos bastidores, sem cenário próprio: palavra do dia errada, check-in longe do restaurante (GPS), 2 por 1 já usado, "simular IA fora do ar" (mostra o texto padrão) e, no restaurante, campanha bloqueada pela trava de margem.

### Cliente: fluxo completo do pedido

As telas 1 a 6 são fiéis e rápidas, com tudo pré-selecionado: o avaliador só toca em "Continuar". O capricho vai para as telas 7 a 10.

1. **Início do app:** endereço fictício, atalhos de categoria, banner, "Últimas lojas" com a Nonna Rosa.
2. **Loja (delivery):** foto de capa, logo redondo, nota, "Padrão · 40-50 min · R$ 7,99", cardápio em lista com foto à direita.
3. **Item:** lasanha à bolonhesa, grupos "Obrigatório" ou "Concluído", quantidade e "Adicionar R$ ...".
4. **Sacola:** "SACOLA", itens, "Peça também", cupom, "Resumo de valores", barra "Total com a entrega" e "Continuar".
5. **Entrega e pagamento:** endereço fictício, "Padrão" ou "Rápida", "Pix", "Revisar pedido". Depois, a folha "Revise o seu pedido" e "Fazer pedido".
6. **Carregando:** "Revisando os itens do pedido...". Depois, a notificação "Pedido confirmado".
7. **Acompanhamento com o convite:** mapa, "Seu pedido está sendo preparado", previsão, resumo do pedido e, logo abaixo, **o cartão do convite**, no padrão dos cartões dessa tela.
8. **Página da Nonna Rosa no Comer Fora:** foto, "1,2 km · Italiana · $$", "Aberto agora", abas "Benefícios / Fotos / Sobre", "Benefícios pra você" (2 por 1, bônus da terça, cartela), comparação de 6.4, horários tranquilos. Barra: "Avaliar" (cinza) e "Salvar benefício" (preto).
9. **No salão, check-in:** abre pelo QR da mesa ou pelo botão "Check-in". Fundo escuro desfocado, "Faça o check-in e junte selos para ganhar!", cartão com a cartela (selos numerados e o prêmio), os benefícios desta visita e "Fazer check-in". Uma folha pede a palavra do dia e os dois consentimentos. Sucesso: "Continue acumulando selos pra ganhar recompensas!", com o primeiro selo e a validade da cartela.
10. **Mostre a tela ao atendente:** tíquete com "Recado do restaurante", o 2 por 1 com a etiqueta verde "Check-in realizado", a cortesia e a hora do check-in. Depois, o **perfil**: visitas, "O que te espera" e "Seus restaurantes" com "1 de 5 selos".

Quem chega sem convite (QR da mesa) cai na tela 9, ganha o selo e um convite de volta.

### Restaurante (computador)

1. **Painel:** mapa de calor da ocupação com os horários ociosos destacados, palavra do dia, campanha no ar e indicadores rápidos.
2. **Copiloto:** "Analisar meu salão", diagnóstico da IA, campanha sugerida **editável** (horários, 2 por 1, bônus, cartela), quadro de regras conferidas e "Aprovar campanha".
3. **Materiais:** roteiro do garçom, recado do restaurante, mensagem do CRM e o display de mesa com QR (fixo, para imprimir uma vez).
4. **Resultados:** os números da seção 10, check-ins suspeitos e "Resumir minha semana".

### Modo demo

- Seletor de persona, relógio da demo, "Simular 4 semanas", "Resetar dados" e "Recomeçar minha demo" (só o Lucas de quem clicou).
- Cada visitante do link ganha a sua própria cópia do Lucas.

---

## 10. Métricas

| Tipo | Métrica | Como calcular |
| --- | --- | --- |
| Meta da empresa | Usuários ativos do Comer Fora | Contexto: de 2,5 para 5 milhões até 2028 |
| **Principal** | Taxa de primeira visita | Clientes do teste que receberam convite de primeira visita e fizeram o primeiro check-in em até 30 dias, dividido pelos que receberam |
| Incrementalidade | Visitas a mais por causa do convite | Taxa de primeira visita do teste menos a do controle (que pode achar o Comer Fora sozinho) |
| Guarda-corpo | Variação do delivery | Pedidos de delivery por cliente, teste contra controle. Se cair mais de 5%, alerta |
| Guarda-corpo | % de visitas em horário tranquilo | Check-ins em horário ocioso dividido pelo total. Protege a cozinha no pico |
| Retorno | Segunda visita | Clientes com 2 ou mais check-ins em 30 dias (comparar, com ressalva, aos 63% do Rio) |
| Custo | Custo por visita a mais | Custo dos benefícios (2 por 1, cortesia, prêmios) dividido pelas visitas a mais. Lembrar que esse custo já é do restaurante hoje: para o iFood, o canal é quase de graça |
| Ativação | Restaurantes ativos | Restaurantes com campanha aprovada e pelo menos 1 check-in na semana |

No topo do painel de resultados, lado a lado: **visitas a mais geradas** e **variação do delivery contra o controle**.

---

## 11. Referências visuais

O material bruto fica em `referencias/` (no `.gitignore`, nunca vai para o repositório). As observações estão em `docs/REFERENCIAS.md`, incluindo a revisão de 13/12/2026 sobre o que deixou o protótipo com "cara de IA".

Cuidados obrigatórios:

- **Os quadros `pedido_13`, `finalizacao_10` e `finalizacao_15` mostram um CPF real. Nunca copie, transcreva ou use.** Alguns quadros mostram o nome e o endereço reais do Samuel: também não usar.
- Não use logos, fotos ou nomes de restaurantes ou marcas reais. Fotos de comida vêm de banco de imagens com licença livre ou de ilustrações.

---

## 12. Etapas de construção

### Fase 1 (concluída e publicada em 12/12/2026)

Etapas 0 a 7 da v1: projeto, moodboard, banco e seed, regras, telas do cliente, restaurante e IA, resultados e demo, revisão e publicação. Depois vieram: display fixo, palavra do dia e "Recomeçar minha demo".

### Fase 2

Uma etapa por vez. Ao fim de cada uma, pare e me mostre.

- **Etapa 8: plano v2.** Este arquivo, `docs/REFERENCIAS.md` e `docs/DECISOES.md` atualizados. **Pare e me mostre.**
- **Etapa 9: protótipo visual das telas 7 a 10.** Telas estáticas, com dados fictícios, numa direção só (fiel ao iFood), mais o painel de bastidores. Pode usar `/moodboard`. **Pare e me mostre** para aprovar o visual antes de ligar ao banco.
- **Etapa 10: dados e seed.** Migrations novas (seção 8.1), seed da Cantina Nonna Rosa com cardápio, clientes dos cenários, simulador ajustado. **Pare e me mostre** algumas linhas.
- **Etapa 11: regras e testes.** Tipos de convite, ofertas, trava de margem, uso dos benefícios, selos e cartela, antifraude (GPS, QR, palavra do dia), com um teste para cada cenário. **Pare e me mostre** os testes passando.
- **Etapa 12: fluxo completo do cliente e bastidores.** Telas 1 a 10, ligadas ao banco e às regras, com o roteiro guiado, o seletor de cenários e os botões de falha. **Pare e me mostre** o fluxo do começo ao fim.
- **Etapa 13: restaurante e IA.** Copiloto com as ofertas novas, materiais (roteiro, recado, CRM), prompts novos registrados em `docs/PROMPTS.md`. **Pare e me mostre** uma campanha criada do zero.
- **Etapa 14: resultados, revisão e publicação.** Métricas da seção 10, página inicial com as três trilhas, teste como avaliador no computador e no celular, IA fora do ar, README atualizado. Push só com a minha aprovação. **Pare e me mostre** o link e os problemas conhecidos.

---

## 13. Riscos e como tratamos

| Risco | Como tratamos no produto |
| --- | --- |
| A IA inventar ofertas, preços ou horários | A IA só sugere dentro de um formato fechado, com itens do cardápio. Todo número passa pelo validador. Textos que não batem são descartados. Nada vai ao ar sem aprovação. |
| Canibalizar o delivery | Convite só depois do pedido confirmado e para outro dia. Grupo de controle mede a variação do delivery. Prioridade para quem está pedindo menos. |
| Lotar a cozinha no pico | Convite e bônus só nos horários tranquilos. Guarda-corpo de % de visitas em horário tranquilo. |
| Benefício que destrói a margem | Trava de margem para o 2 por 1, a cortesia e o prêmio. Teto diário de benefícios. |
| Fraude no check-in | QR assinado, GPS no botão de check-in, palavra do dia, data e hora na tela do benefício, um 2 por 1 por cliente, alerta de aparelho com várias contas. |
| Privacidade (LGPD) | Consentimentos separados e não marcados, benefício não depende de marketing, sem CPF, versão do consentimento guardada, só dados fictícios. |
| Falha da API de IA | Nova tentativa automática e texto padrão para cada função. |
| Confusão com o app oficial | Faixa fixa de protótipo, sem logo do iFood, nomes e imagens fictícios. |

---

## 14. Roteiro da demo (8 minutos)

1. **Problema (1 min):** o Comer Fora é pouco conhecido (2,5 mi de 65 mi, segundo o briefing), o salão fica vazio em alguns horários e o cliente de delivery que mora perto nunca foi lá.
2. **Cliente (2,5 min):** Lucas pede a lasanha do começo ao fim. Na tela de acompanhamento aparece o convite. Ele abre a página da Nonna Rosa, vê o 2 por 1 e o bônus da terça, salva o benefício. Nos bastidores, vira terça 19h; ele escaneia o QR, digita a palavra do dia, faz check-in, ganha o primeiro selo e mostra a tela do 2 por 1 ao atendente.
3. **Restaurante (2 min):** Dona Márcia vê o mapa de calor, pede a análise ao copiloto, ajusta o bônus e aprova. Os materiais aparecem.
4. **Resultados (1 min):** simular 4 semanas; visitas a mais, variação do delivery contra o controle e custo por visita.
5. **Riscos e próximos passos (1,5 min):** como a IA é controlada, antifraude, LGPD e o que vem depois: reserva de mesa integrada (Get In e Tagme), happy hour para quem pede almoço no trabalho, e a lista de restaurantes com salão que ainda não estão no Comer Fora, para o time comercial.

---

## 15. Definição de pronto (Fase 2)

- [ ] Qualquer pessoa abre o link e entende o que fazer sem ajuda, guiada pelas trilhas e pelo roteiro.
- [ ] Os cinco cenários e as falhas da seção 9 funcionam.
- [ ] O fluxo completo do cliente (pedido, convite, benefício salvo, check-in, selo e tela do benefício) e o fluxo do restaurante funcionam do começo ao fim.
- [ ] As telas do cliente seguem `docs/REFERENCIAS.md` e não têm nada de demo dentro do celular.
- [ ] Só mecânicas reais do Comer Fora: 2 por 1, cortesia, cartela de selos e "Mostre a tela ao atendente".
- [ ] Os dados ficam guardados no banco e aparecem no painel.
- [ ] As quatro funções de IA funcionam, e o produto continua funcionando se a IA falhar.
- [ ] Todas as regras da seção 6 têm testes passando.
- [ ] O painel mostra a métrica principal, o grupo de controle e os dois guarda-corpos.
- [ ] `docs/DECISOES.md` e `docs/PROMPTS.md` estão preenchidos.
- [ ] Nenhum dado pessoal real, logo ou nome de restaurante real aparece no produto ou no repositório.
