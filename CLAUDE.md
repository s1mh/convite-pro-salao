# Convite pro Salão: plano de construção do case iFood Comer Fora

Este arquivo é o guia do projeto. Leia tudo antes de começar e volte a ele sempre que tiver dúvida. Ele foi escrito pelo Samuel, candidato ao programa GenAI 2027 do iFood na trilha AI Builder, para orientar você, Claude Code, na construção do case.

Nome do produto: **Convite pro Salão** (nome provisório, pode mudar depois).

---

## 1. Como trabalhar comigo

Siga estas regras durante todo o projeto:

1. Fale comigo sempre em português do Brasil, com linguagem simples e direta.
2. Trabalhe por etapas, na ordem da seção 12. Ao fim de cada etapa, pare, me mostre o resultado e espere minha aprovação antes de seguir.
3. Antes de escrever código em uma etapa nova, me apresente um plano curto com o que vai fazer.
4. Se algo neste arquivo estiver confuso ou contraditório, me pergunte. Não invente uma regra de negócio por conta própria.
5. Mantenha dois arquivos de registro, porque eles vão virar o slide do processo:
   - `docs/DECISOES.md`: cada decisão importante, com data, o que foi decidido e por quê.
   - `docs/PROMPTS.md`: cada versão dos prompts de IA do produto, o que mudou e por qual motivo (por exemplo, "v2: a IA inventava valores, adicionei validação").
6. Faça commits pequenos e com mensagens claras em português.
7. Nunca coloque chaves, senhas ou tokens no código. Use variáveis de ambiente e um arquivo `.env.example` sem valores reais.

---

## 2. Contexto do case

O iFood pediu uma solução que alavanque o **iFood Comer Fora**: a parte do app para quem sai para comer, com reservas de mesa, benefícios (como 2 por 1, cortesia e doce grátis), check-in e programa de fidelidade.

O que será avaliado:

- **Diagnóstico do problema:** para quem resolvemos, qual é a dor e como medimos sucesso.
- **Solução funcionando:** o fluxo roda do começo ao fim, em um link público, sem depender do Samuel.
- **Profundidade da construção:** interface, lógica, dados e IA trabalhando juntos.
- **Visão de negócio:** que resultado a solução gera para o iFood e para quem usa.
- **Domínio da solução:** o Samuel precisa explicar e mudar qualquer parte na hora.

Regras obrigatórias do case:

- Usar apenas dados fictícios criados por nós. Nenhum dado interno do iFood e nenhum dado pessoal real.
- A IA deve estar onde faz sentido. Uma conversa com IA, sozinha, não é um produto.
- Precisa ter interface, lógica e dados guardados.

Números do briefing (são fictícios, fornecidos pelo iFood, e devem ser citados como "segundo o briefing"):

- Só 20% dos restaurantes ativos divulgam o Comer Fora no salão.
- 75% dos 400 mil restaurantes parceiros operam só com delivery.
- Meta de usuários ativos do Comer Fora: de 2,5 milhões para 5 milhões até 2028.
- Jornada: descoberta, reserva, chegada, consumo e retorno.

---

## 3. O problema e a ideia central

### O problema

Do lado do restaurante:

- O restaurante tem salão, mas o salão fica vazio em alguns dias e horários (por exemplo, terça às 19h).
- Ele já tem ferramentas do Comer Fora, mas não usa bem: quase não divulga no salão e dá o mesmo desconto para todo mundo, inclusive para quem viria de qualquer jeito.

Do lado do cliente:

- O cliente pede delivery daquele restaurante toda semana e mora perto, mas nunca foi ao salão.
- Ele não tem um motivo concreto para ir. Com frete grátis ou cupom, o delivery parece sempre mais vantajoso.

### A ideia central

O iFood é o único que sabe, ao mesmo tempo, **quem pede delivery de qual restaurante, com que frequência e de onde**. Vamos usar isso para convidar o cliente certo a visitar o salão no horário em que o restaurante tem mesa sobrando.

Como funciona:

1. **O restaurante**, com ajuda de um copiloto de IA, descobre os horários ociosos do salão e cria uma campanha com um desconto que cabe na margem dele.
2. **O cliente**, depois de fazer um pedido de delivery, vê um convite na tela de acompanhamento: "Você pede daqui toda semana e mora a 1,2 km. Na terça, das 18h às 20h, o salão está tranquilo. Vá lá e ganhe R$ 15."
3. **O cliente vai ao salão**, faz check-in pelo QR da mesa e o desconto é aplicado.
4. **O restaurante e o iFood** acompanham o resultado em um painel, comparando quem recebeu o convite com um grupo de controle que não recebeu.

Uma segunda porta de entrada usa o mesmo motor: o **QR na mesa** para quem já está no salão. A pessoa faz check-in e ganha um convite de retorno para um horário ocioso.

### Decisões importantes, e por quê

- **O convite aparece depois do pedido confirmado, nunca antes.** Assim não atrapalhamos o pedido de hoje e não perdemos a comissão do delivery. O convite é para outro dia.
- **Quem decide valor, horário e quem recebe é uma regra fixa no código, não a IA.** A IA ajuda a analisar, sugerir e escrever. Isso evita que a IA invente descontos.
- **Sempre existe um grupo de controle.** É assim que provamos que o convite gera visitas novas e que o delivery não cai.

---

## 4. Para quem é

| Persona | Quem é | O que quer |
| --- | --- | --- |
| Dona Márcia, dona de restaurante | Tem uma pizzaria com salão de 40 lugares em Osasco. Usa o iFood para delivery. | Encher o salão nos dias fracos sem dar desconto à toa. Não tem tempo para planejar marketing. |
| Lucas, cliente frequente | Pede pizza da Dona Márcia quase toda semana. Mora a 1,2 km. | Comer bem e economizar. Topa sair de casa se valer a pena. |
| Avaliador do iFood | Gestor que vai testar o link. | Entender o produto em poucos minutos, usar do começo ao fim e ver números que fazem sentido. |

---

## 5. Stack técnica

Use esta stack, a não ser que exista um motivo forte para mudar. Se mudar, registre em `docs/DECISOES.md`.

| Peça | Escolha | Por quê |
| --- | --- | --- |
| Aplicação | Next.js (App Router) com TypeScript | Front e back no mesmo projeto, deploy simples. |
| Estilo | Tailwind CSS | Rápido para prototipar e fácil de imitar o visual de referência. |
| Banco de dados | Supabase (Postgres) | Dados guardados de verdade, painel visual para mostrar na apresentação, plano gratuito. |
| IA no produto | API da Anthropic (Claude), modelo definido na variável `ANTHROPIC_MODEL` (padrão `claude-sonnet-5-5`) | Saída estruturada confiável, bom em português. |
| QR Code | Biblioteca `qrcode` | Gera o QR da mesa no servidor. |
| Validação | `zod` | Valida tudo que vem da IA antes de usar. |
| Deploy | Vercel | Link público estável e gratuito. |

Variáveis de ambiente esperadas (`.env.example`):

```
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-sonnet-5-5
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
QR_SECRET=
```

Toda chamada à IA acontece no servidor. A chave da API nunca vai para o navegador.

---

## 6. Regras de negócio

Esta é a parte mais importante do produto. Tudo aqui é código determinístico, testável e sem IA. Coloque todas as regras em `lib/regras/` e escreva testes automáticos para cada uma.

Todos os números abaixo devem ficar em um único arquivo de configuração (`lib/regras/config.ts`), para o Samuel conseguir mudar na hora durante a apresentação.

### 6.1 Horário ocioso

- Um horário é **ocioso** quando a ocupação média do salão naquele dia da semana e faixa de hora é menor que **40%**.
- Um horário é **pico** quando a ocupação média é maior ou igual a **75%**.
- O convite e o desconto só valem em horários ociosos.

### 6.2 Quem pode receber o convite depois do pedido

Todas as condições precisam ser verdadeiras:

1. O cliente está no **grupo de teste** (veja 6.6).
2. O pedido atual já foi **confirmado**.
3. O cliente fez pelo menos **2 pedidos de delivery** desse restaurante nos últimos **60 dias**.
4. A distância entre o cliente e o restaurante é de no máximo **3 km**.
5. O restaurante tem uma **campanha ativa** e aprovada.
6. Existe pelo menos um horário ocioso da campanha nos próximos **7 dias**.
7. O cliente não recebeu nenhum convite nos últimos **7 dias**.
8. O restaurante ainda não atingiu o **limite diário de convites** definido na campanha.

**Prioridade:** quando houver mais clientes elegíveis do que convites disponíveis, priorize quem tem **frequência de delivery em queda** (pediu menos nos últimos 30 dias do que nos 30 dias anteriores). Para esse cliente, a alternativa ao salão não é pedir mais delivery, é sumir do app. Por isso ele tem menos risco de canibalização.

### 6.3 Valor do desconto

- O restaurante define na campanha: o **valor do desconto em reais**, o **desconto máximo por visita** e a **margem mínima** que aceita.
- O sistema calcula a margem depois do desconto usando o ticket médio do salão e o custo médio informado. Se ficar abaixo da margem mínima, a campanha é **bloqueada** com uma mensagem clara.
- A IA pode sugerir um valor, mas o validador sempre ajusta para o limite permitido e mostra o que foi ajustado.

### 6.4 Comparação delivery versus salão

No convite, mostre ao cliente quanto ele economiza indo ao salão, usando o pedido que ele acabou de fazer:

- **No delivery:** subtotal + taxa de entrega + taxa de serviço menos cupons já usados.
- **No salão, no horário do convite:** subtotal menos desconto do convite.
- **Economia:** a diferença entre os dois, em reais.

Exemplo: "No delivery você pagou R$ 52,78. No salão, na terça das 18h às 20h, sairia por R$ 31,80."

### 6.5 Check-in e uso do desconto (antifraude)

- Cada mesa tem um QR com um **token que muda a cada 60 segundos** (HMAC com `QR_SECRET`, id da mesa e janela de tempo). Um QR fotografado não funciona depois.
- O desconto só é aplicado se o check-in acontecer **dentro do horário ocioso** do convite.
- **Um uso por cliente por campanha.**
- O restaurante tem um **teto diário** de descontos usados.
- Se o mesmo dispositivo fizer check-in em mais de 3 contas no mesmo dia, marque como **suspeito** e mostre no painel.

### 6.6 Grupo de controle

- Na criação dos dados de exemplo, cada cliente é sorteado uma vez: **80% no grupo de teste** e **20% no grupo de controle**.
- Clientes do grupo de controle nunca recebem o convite, mas continuam sendo medidos.
- O painel de resultados sempre compara os dois grupos.

### 6.7 Consentimento (LGPD)

- No check-in, o cliente vê dois consentimentos separados:
  1. Obrigatório para usar o desconto: registrar a visita.
  2. Opcional: receber ofertas do restaurante.
- O desconto **nunca depende** do consentimento opcional.
- Guarde a versão do texto de consentimento e a data de aceite.

---

## 7. Onde a IA entra

A IA tem quatro funções no produto. Em todas elas:

- A resposta sempre volta em **JSON**, validado com `zod`.
- Se a resposta for inválida, tente **uma** vez de novo. Se falhar de novo, use o **texto padrão** (fallback) e registre no log.
- Nenhum número que a IA escreve é usado sem passar pelo validador das regras.
- Toda chamada é registrada na tabela `ai_logs`, com a versão do prompt.
- Os prompts ficam em arquivos separados em `prompts/`, com versão no nome (por exemplo, `prompts/diagnostico.v1.md`), para mostrar a evolução na apresentação.

### 7.1 Diagnóstico e campanha sugerida (copiloto do restaurante)

**Quando:** o restaurante clica em "Analisar meu salão".
**Entrada:** ocupação média por dia e hora, ticket médio, custo médio, margem mínima e número de clientes de delivery próximos.
**Saída:** horários ociosos encontrados, uma campanha sugerida e uma explicação simples.

Prompt de sistema (v1):

```
Você é um consultor de restaurantes que ajuda donos de pequenos restaurantes brasileiros a encher o salão nos horários vazios.

Você recebe dados de ocupação do salão por dia da semana e faixa de hora, além de informações financeiras do restaurante.

Sua tarefa:
1. Identificar até 3 faixas de horário com ocupação abaixo de 40%.
2. Sugerir uma única campanha de convite para essas faixas.
3. Explicar a sugestão em linguagem simples, como se falasse com o dono, em no máximo 3 frases.

Regras:
- Use apenas os dados recebidos. Não invente números.
- Nunca sugira campanha em faixas com ocupação de 75% ou mais.
- O desconto sugerido não pode passar do limite informado em <limites>.
- Escreva em português do Brasil, sem jargão.
- Responda somente com o JSON no formato pedido, sem texto antes ou depois.
```

Mensagem do usuário (modelo):

```
<restaurante>
Nome: {{nome}}
Categoria: {{categoria}}
Ticket médio no salão: R$ {{ticket_medio}}
Custo médio por pedido: R$ {{custo_medio}}
Margem mínima aceita: {{margem_minima}}%
Clientes de delivery a até 3 km com 2 ou mais pedidos em 60 dias: {{clientes_proximos}}
</restaurante>

<ocupacao>
{{tabela_ocupacao_dia_hora}}
</ocupacao>

<limites>
Desconto máximo por visita: R$ {{desconto_maximo}}
</limites>

Formato de resposta:
{
  "faixas_ociosas": [{"dia_semana": "terca", "hora_inicio": 18, "hora_fim": 20, "ocupacao_media": 0.28}],
  "campanha": {"dias": ["terca"], "hora_inicio": 18, "hora_fim": 20, "desconto_reais": 15, "validade_dias": 21, "limite_diario": 10},
  "explicacao": "texto curto"
}
```

### 7.2 Materiais do salão

**Quando:** depois que o restaurante aprova a campanha.
**Saída:** texto do display de mesa, roteiro de 15 segundos para o garçom e texto para post nas redes do restaurante.

Prompt de sistema (v1):

```
Você escreve materiais curtos de divulgação para o salão de um restaurante brasileiro.

Regras:
- Use somente os valores, dias e horários informados em <campanha>. Não crie outros números, preços ou promoções.
- Tom simpático, direto e informal, como um garçom conversando.
- Display de mesa: até 120 caracteres.
- Roteiro do garçom: até 3 frases, que caibam em 15 segundos de fala.
- Post: até 280 caracteres, sem hashtags inventadas.
- Responda somente com o JSON pedido.
```

Formato de resposta:

```
{
  "display_mesa": "texto",
  "roteiro_garcom": "texto",
  "post": "texto"
}
```

Validação obrigatória: procure qualquer valor em reais, porcentagem, dia ou horário no texto gerado. Se algum não bater com a campanha aprovada, descarte e use o fallback.

### 7.3 Mensagem personalizada do convite

**Quando:** no momento em que o convite aparece para o cliente depois do pedido.
**Entrada:** primeiro nome fictício do cliente, prato que ele mais pede, nome do restaurante, distância, dia, horário e valor já validados.
**Saída:** título e texto curto.

Prompt de sistema (v1):

```
Você escreve convites curtos e calorosos para um cliente visitar o salão de um restaurante de que ele já gosta.

Regras:
- Use somente os dados de <convite>. Não altere valores, dias ou horários.
- Mencione o prato favorito do cliente de forma natural.
- Título com até 50 caracteres. Texto com até 160 caracteres.
- Não use pressão ("última chance", "corra").
- Responda somente com o JSON pedido.
```

Formato de resposta:

```
{ "titulo": "texto", "texto": "texto" }
```

Para não deixar a tela lenta, gere a mensagem no servidor e use cache por cliente e campanha.

### 7.4 Resumo semanal para o restaurante

**Quando:** na tela de resultados, botão "Resumir minha semana".
**Entrada:** os números do painel (já calculados pelo código).
**Saída:** até 4 frases explicando o que aconteceu e uma sugestão de ajuste.
**Regra:** a IA não calcula nada. Ela só explica números que recebeu prontos.

---

## 8. Dados

### 8.1 Tabelas

| Tabela | Campos principais |
| --- | --- |
| `restaurants` | id, nome, categoria, endereço fictício, latitude, longitude, tem_salao, lugares, ticket_medio, custo_medio, margem_minima, taxa_entrega |
| `tables` | id, restaurant_id, numero |
| `occupancy` | restaurant_id, dia_semana, hora, ocupacao_media (de 0 a 1) |
| `customers` | id, primeiro_nome fictício, latitude, longitude, grupo (teste ou controle), device_id |
| `delivery_orders` | id, customer_id, restaurant_id, criado_em, subtotal, taxa_entrega, taxa_servico, cupom, itens |
| `campaigns` | id, restaurant_id, status (rascunho, ativa, pausada), dias, hora_inicio, hora_fim, desconto_reais, validade_dias, limite_diario, explicacao_ia, materiais, aprovada_em |
| `invites` | id, campaign_id, customer_id, origem (pos_pedido ou qr_mesa), titulo, texto, mostrado_em, aceito_em, expira_em, status |
| `checkins` | id, customer_id, restaurant_id, table_id, invite_id, criado_em, em_horario_ocioso, device_id, suspeito |
| `redemptions` | id, invite_id, checkin_id, desconto_reais, ticket_reais |
| `consents` | id, customer_id, versao_texto, registro_visita, marketing, aceito_em |
| `ai_logs` | id, tipo, versao_prompt, entrada, saida, valido, usou_fallback, criado_em |

### 8.2 Dados de exemplo (seed)

Crie um script `npm run seed` que apaga e recria tudo:

- 10 restaurantes fictícios em Osasco e região, com nomes inventados (não use marcas reais). Categorias variadas: pizzaria, hamburgueria, japonês, comida brasileira, açaí, bar.
- 4 semanas de ocupação por dia e hora, com padrão realista: picos na sexta e no sábado à noite e no almoço de semana; vales na segunda, terça e quarta à noite.
- 300 clientes fictícios espalhados num raio de 5 km, sorteados entre teste (80%) e controle (20%).
- 3 meses de pedidos de delivery, com alguns clientes com frequência em queda.
- Um restaurante principal para a demo, a **Pizzaria Forno da Vila**, com o salão vazio na terça e na quarta à noite.
- Um cliente principal para a demo, o **Lucas**, que pede da Forno da Vila toda semana e mora a 1,2 km.

### 8.3 Simulador de resultados

Como não teremos clientes reais, crie um botão "Simular 4 semanas" no modo demo. Ele gera convites, aceites, check-ins e usos com taxas configuráveis, e também gera visitas espontâneas no grupo de controle. **Todo número simulado deve aparecer com a etiqueta "simulado"** no painel.

---

## 9. Telas

Visual de referência: o app do iFood (veja a seção 11). A interface do cliente aparece dentro de uma moldura de celular. A interface do restaurante é uma tela de computador.

Em todas as telas, mostre uma faixa discreta no rodapé: "Protótipo de case para o processo seletivo GenAI. Dados fictícios. Não é um produto oficial do iFood."

### Entrada

- **`/` Início:** explica o produto em 2 frases e mostra três botões: "Sou cliente", "Sou restaurante" e "Modo demo". Não exige login.

### Cliente (moldura de celular)

1. **Pedido confirmado:** imita a tela de acompanhamento do pedido (tempo de entrega, restaurante, itens). Logo abaixo aparece o **cartão do convite**. É a porta de entrada principal.
2. **Detalhe do convite:** comparação delivery versus salão, dias e horários válidos, distância, regras em linguagem simples e o botão "Quero ir".
3. **Meus convites:** lista de convites salvos, com validade e status.
4. **Check-in pelo QR da mesa:** abre pelo QR. Mostra os consentimentos, confirma a visita e mostra o desconto aplicado. Se estiver fora do horário, explica de forma gentil quando o desconto vale.
5. **QR da mesa para quem chegou sem convite:** check-in, mensagem de boas-vindas e um convite de retorno para um horário ocioso.

### Restaurante (computador)

1. **Painel:** mapa de calor da ocupação (dias da semana por horas), com os horários ociosos destacados, e indicadores rápidos.
2. **Copiloto:** botão "Analisar meu salão", diagnóstico da IA, campanha sugerida **editável**, quadro mostrando cada regra validada (verde ou vermelho), e o botão "Aprovar campanha". Nada vai ao ar sem aprovação.
3. **Materiais:** textos gerados pela IA e o QR de cada mesa pronto para imprimir.
4. **Resultados:** funil e comparação teste versus controle (seção 10), lista de check-ins suspeitos e botão "Resumir minha semana".

### Modo demo

- Seletor de persona (Lucas, Dona Márcia).
- **Relógio da demo:** permite escolher dia e hora simulados (por exemplo, terça 19h) para testar o check-in em horário ocioso.
- Botões "Simular 4 semanas" e "Resetar dados".
- Atalho para abrir o check-in do QR da mesa no mesmo navegador (para a demo funcionar sem celular).

---

## 10. Métricas

| Tipo | Métrica | Como calcular |
| --- | --- | --- |
| Principal | Taxa de primeira visita ao salão | Clientes do grupo de teste que receberam convite e fizeram check-in em até 30 dias, dividido pelos que receberam convite |
| Incrementalidade | Visitas a mais por causa do convite | Taxa de visita do grupo de teste menos a taxa do grupo de controle |
| Guarda-corpo | Variação do delivery | Pedidos de delivery por cliente no grupo de teste comparado ao grupo de controle. Se cair mais de 5%, mostre um alerta |
| Retorno | Segunda visita | Clientes com 2 ou mais check-ins em 30 dias |
| Eficiência | % das visitas em horário ocioso | Check-ins em horário ocioso dividido pelo total de check-ins |
| Custo | Custo por visita a mais | Total de descontos dados dividido pelas visitas a mais |
| Ativação | Restaurantes ativos | Restaurantes com pelo menos 1 campanha aprovada e 1 check-in na semana |

No painel de resultados, a primeira coisa que aparece são dois números lado a lado: **visitas a mais geradas** e **variação do delivery contra o controle**.

---

## 11. Referências visuais

O Samuel gravou dois vídeos do app do iFood e tirou prints. Eles ficam na pasta `referencias/`:

- `referencias/video_comer_fora.mp4`: fluxo do Comer Fora (menu, home do Comer Fora, mapa, lista, página do restaurante, check-in).
- `referencias/video_pedido.mp4`: fluxo de um pedido de delivery (página do restaurante, montagem do item, sacola, entrega, pagamento e revisão do pedido).
- `referencias/prints/`: prints avulsos.

Como usar:

1. Extraia quadros dos vídeos com ffmpeg, por exemplo um a cada 2 segundos:
   `ffmpeg -i referencias/video_pedido.mp4 -vf fps=0.5 referencias/quadros/pedido_%02d.png`
2. Olhe os quadros e anote em `docs/REFERENCIAS.md` o que observou: cores, fontes, cantos arredondados, espaçamentos, estrutura de cartões, posição dos botões e tom dos textos.
3. Use essas observações na construção. O objetivo é que o protótipo pareça uma funcionalidade natural do app, não um site à parte.

Cuidados obrigatórios:

- **Um dos quadros do vídeo de pedido mostra um CPF real. Nunca copie, transcreva ou use esse dado.** Use apenas dados fictícios.
- Não use logos, fotos ou nomes de restaurantes reais que aparecem nos vídeos. Crie nomes e imagens fictícios (ilustrações simples, ícones ou blocos de cor).
- Adicione `referencias/` ao `.gitignore`. Os vídeos e quadros não podem ir para um repositório público.

---

## 12. Etapas de construção

Faça uma etapa por vez. Ao fim de cada uma, pare e me mostre.

### Etapa 0: preparar o projeto

- Crie o projeto Next.js com TypeScript e Tailwind, a estrutura de pastas, o `.gitignore`, o `.env.example` e os arquivos `docs/DECISOES.md`, `docs/PROMPTS.md` e `docs/REFERENCIAS.md`.
- Extraia os quadros dos vídeos e preencha `docs/REFERENCIAS.md`.
- **Pare e me mostre** o resumo das referências.

### Etapa 1: moodboard com quatro protótipos

Antes de qualquer lógica, crie uma página `/moodboard` com **quatro protótipos visuais diferentes**. Cada protótipo mostra três telas estáticas, com dados fictícios:

1. O cartão do convite na tela de pedido confirmado.
2. O detalhe do convite.
3. O copiloto do restaurante.

As quatro direções:

| Protótipo | Direção | Ideia principal |
| --- | --- | --- |
| A | Nativo iFood | Parece uma funcionalidade que já existe no app. Cartões brancos, vermelho como destaque, mesma linguagem visual dos vídeos. |
| B | Comparador de economia | O centro de tudo é a comparação delivery versus salão em reais, com o valor economizado em destaque. |
| C | Missão e conquista | O convite vira uma missão com progresso (primeira visita, segunda visita), selos e recompensa. |
| D | Horário e mapa | O destaque é quando e onde: uma faixa de horários com os momentos tranquilos do salão e um mini mapa com a distância. |

Regras do moodboard:

- Os quatro usam as referências da seção 11, mas cada um com uma personalidade própria.
- Embaixo de cada protótipo, escreva em 2 frases os pontos fortes e os riscos daquela direção.
- **Pare e me mostre.** Eu escolho uma direção (ou uma mistura) e só então seguimos.

### Etapa 2: banco de dados e seed

- Crie as tabelas da seção 8 no Supabase, usando migrations versionadas.
- Crie o script de seed com os dados da seção 8.2.
- **Pare e me mostre** algumas linhas de cada tabela.

### Etapa 3: regras de negócio

- Implemente tudo da seção 6 em `lib/regras/`, com a configuração em um único arquivo.
- Escreva testes automáticos para cada regra, incluindo casos que devem ser bloqueados.
- **Pare e me mostre** os testes passando.

### Etapa 4: telas do cliente

- Implemente as telas do cliente na direção visual escolhida, ligadas ao banco e às regras.
- O fluxo completo precisa funcionar: pedido confirmado, convite, aceitar, check-in pelo QR, desconto aplicado.
- **Pare e me mostre** o fluxo funcionando.

### Etapa 5: telas do restaurante e IA

- Implemente o painel, o copiloto, os materiais e o QR das mesas.
- Implemente as quatro funções de IA da seção 7, com validação, nova tentativa, fallback e log.
- Registre a versão 1 de cada prompt em `docs/PROMPTS.md`.
- **Pare e me mostre** uma campanha sendo criada do zero.

### Etapa 6: resultados e modo demo

- Implemente o painel de resultados da seção 10, o simulador e o modo demo.
- **Pare e me mostre** o painel com dados simulados.

### Etapa 7: revisão e publicação

- Teste o fluxo inteiro como um avaliador que nunca viu o produto, no computador e em tela de celular.
- Teste o que acontece se a API de IA falhar (o produto tem que continuar funcionando com os textos padrão).
- Proteja as rotas de IA contra uso abusivo (limite de chamadas por minuto).
- Publique na Vercel e confira o link em uma janela anônima.
- **Pare e me mostre** o link final e uma lista de problemas conhecidos, se houver.

---

## 13. Riscos e como tratamos

| Risco | Como tratamos no produto |
| --- | --- |
| A IA inventar descontos, preços ou horários | A IA só sugere dentro de um formato fechado. Todo número passa pelo validador. Textos com números que não batem são descartados. Nada vai ao ar sem aprovação do restaurante. |
| Canibalizar o delivery | O convite aparece só depois do pedido confirmado e vale para outro dia. Grupo de controle mede a variação do delivery. Prioridade para clientes com frequência em queda. |
| Desconto que destrói a margem do restaurante | Desconto só em horário ocioso, com teto por visita, teto diário e trava de margem mínima. |
| Fraude no check-in | QR com token que muda a cada 60 segundos, um uso por cliente por campanha, alerta para dispositivos com várias contas. |
| Privacidade (LGPD) | Consentimentos separados, desconto não depende de aceitar marketing, coleta mínima, registro da versão do consentimento, apenas dados fictícios. |
| Falha da API de IA na demo | Nova tentativa automática e textos padrão para cada função. |
| Confusão com o app oficial | Faixa fixa informando que é um protótipo com dados fictícios. Nomes e imagens fictícios. |

---

## 14. Roteiro da demo (8 minutos)

Use este roteiro para garantir que o produto tenha tudo que a apresentação precisa:

1. **Problema (1 min):** o salão fica vazio em alguns horários e o cliente de delivery que mora perto nunca foi lá.
2. **Restaurante (2 min):** Dona Márcia abre o painel, vê o mapa de calor, pede a análise ao copiloto, ajusta e aprova a campanha. Os materiais e o QR aparecem.
3. **Cliente (2 min):** Lucas faz um pedido, vê o convite na tela de acompanhamento, compara delivery e salão, aceita. No relógio da demo, vira terça 19h, ele faz check-in pelo QR e o desconto é aplicado.
4. **Resultados (1,5 min):** simular 4 semanas, mostrar visitas a mais, variação do delivery contra o controle e custo por visita.
5. **Riscos e próximos passos (1,5 min):** como a IA é controlada, antifraude, LGPD e o que faria num piloto real.

---

## 15. Definição de pronto

O projeto está pronto quando:

- [ ] Qualquer pessoa abre o link e entende o que fazer sem ajuda.
- [ ] O fluxo do cliente e o fluxo do restaurante funcionam do começo ao fim.
- [ ] Os dados ficam guardados no banco e aparecem no painel.
- [ ] As quatro funções de IA funcionam, e o produto continua funcionando se a IA falhar.
- [ ] Todas as regras da seção 6 têm testes passando.
- [ ] O painel mostra a métrica principal, o grupo de controle e o guarda-corpo do delivery.
- [ ] `docs/DECISOES.md` e `docs/PROMPTS.md` estão preenchidos.
- [ ] Nenhum dado pessoal real, logo ou nome de restaurante real aparece no produto ou no repositório.
