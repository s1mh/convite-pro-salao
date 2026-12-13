<p align="center">
  <a href="#português">Português</a> · <a href="#english">English</a>
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-12110e?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-12110e?logo=react&logoColor=61dafb">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-12110e?logo=typescript&logoColor=3178c6">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres-12110e?logo=supabase&logoColor=3ecf8e">
  <img alt="Claude" src="https://img.shields.io/badge/IA-Claude-12110e?logo=anthropic&logoColor=white">
  <img alt="Testes" src="https://img.shields.io/badge/testes-135%20unit-1e7a4d">
</p>

---

## Português

# Convite pro Salão

**Convite pro Salão** é um protótipo para o iFood pra Comer Fora. Ele leva as ofertas que o Comer Fora já tem (2 por 1 na primeira visita, cortesia e cartela de selos) até quem pede delivery de um restaurante toda semana e mora perto, no horário em que esse restaurante tem mesa sobrando.

A ideia central: o iFood é o único que sabe, ao mesmo tempo, **quem pede de qual restaurante, com que frequência e de onde**. O Convite pro Salão usa isso para virar o canal de aquisição do Comer Fora dentro do delivery: o convite aparece na tela de acompanhamento, depois do pedido confirmado, e vale para outro dia.

> Protótipo de case para o processo seletivo GenAI 2027 do iFood (trilha AI Builder). Todos os dados são fictícios. Não é um produto oficial do iFood e não usa nenhum dado interno da empresa.

**Protótipo no ar:** [convite-pro-salao.vercel.app](https://convite-pro-salao.vercel.app)

### O problema

O Comer Fora é pouco conhecido: são 2,5 milhões de usuários ativos contra 65 milhões no iFood, segundo o briefing do case (números fictícios fornecidos pelo iFood). A oferta existe, mas fica numa aba que a pessoa precisa ir procurar, e só 20% dos restaurantes divulgam o programa no salão. Ao mesmo tempo, o salão fica vazio em alguns dias e horários e lota em outros, e mandar gente no pico atrasa o delivery: 78% dos restaurantes usam a mesma cozinha para os dois, segundo a Abrasel.

### O que já funciona

A página inicial oferece três trilhas: **ver o produto em 3 minutos**, **lado do restaurante em 2 minutos** e **explorar cenários**. Em todas as telas, um painel "Bastidores" mostra o que o sistema decidiu e por quê, com um roteiro guiado de "Faça" e "Repare".

- **Cliente (tela de celular):** o pedido de delivery completo, o convite como um cartão da tela de acompanhamento, a página do restaurante no Comer Fora com o 2 por 1, o bônus do horário tranquilo e a cartela, "Salvar benefício", check-in pelo QR do salão (ou pelo botão, que confere o GPS), palavra do dia, dois consentimentos, o primeiro selo e a tela "Mostre a tela ao atendente". Sem código e sem CPF, como no app real para restaurantes independentes.
- **Cinco cenários:** primeira visita (Lucas), volta com a cartela pela metade (Carla), chegou sem convite e escaneou o QR já sentado (Rafael), grupo de controle (Bia) e horário de pico. Falhas testáveis por botão: palavra do dia errada, check-in longe do restaurante, 2 por 1 já usado, IA fora do ar e campanha bloqueada pela trava de margem.
- **Restaurante (tela de computador):** mapa de calor da ocupação, copiloto de IA que sugere a campanha (horários, prato do 2 por 1, bônus e cartela), campanha editável com cada regra conferida em verde ou vermelho, trava de margem, materiais escritos pela IA (roteiro do garçom, recado da dona e mensagem de CRM) e um display com um QR só, igual em todas as mesas e no balcão, que se imprime uma vez.
- **Resultados:** visitas a mais geradas pelo convite e variação do delivery contra o grupo de controle, lado a lado; taxa de primeira visita, visitas no horário tranquilo, segunda visita, custo por visita a mais, funil, check-ins suspeitos. No topo, o resumo da semana pela IA, com um ajuste da campanha sugerido (e conferido pelas regras) que o restaurante aceita ou edita no copiloto.
- **Modo demo:** relógio para simular dia e hora, "Simular 4 semanas", "Resetar dados" e "Recomeçar minha demo". Cada visitante do link ganha a sua própria cópia de cada cliente e a sua própria campanha, então várias pessoas podem testar ao mesmo tempo.

### Como a IA entra, com honestidade

Há duas camadas, e é importante separar.

**No produto.** A IA está em quatro pontos: o diagnóstico do salão com a campanha sugerida, os materiais de divulgação, a mensagem do convite e o resumo dos resultados com um ajuste sugerido. Em todos, a IA é tratada como um componente não confiável:

- **Quem decide oferta, horário e quem recebe o convite é uma regra fixa no código**, com testes. A IA sugere e escreve, e nada vai ao ar sem a aprovação do restaurante.
- A resposta volta em JSON e passa por **validação com zod e por uma conferência de conteúdo**. Qualquer valor em reais, porcentagem, dia, horário, item do cardápio ou promoção que não esteja na campanha descarta o texto.
- Se falhar, a IA tenta **uma vez de novo**, recebendo os erros. Se falhar outra vez, entra um **texto padrão** escrito em código. A tela mostra um selo dizendo se o texto veio da IA ou do padrão.
- Toda chamada vai para a tabela `ai_logs`, com a versão do prompt. Os prompts ficam versionados em [`prompts/`](prompts) e a evolução está em [docs/PROMPTS.md](docs/PROMPTS.md).
- Há **limite de chamadas** por visitante, por IP e no total. Acima do limite, o produto usa o texto padrão e continua funcionando.

**No processo.** Eu idealizei o Convite pro Salão e o construí de ponta a ponta com o Claude Code, um agente de IA, guiado por um plano detalhado ([CLAUDE.md](CLAUDE.md)) com as regras de negócio, as etapas e os critérios de pronto. As decisões de produto, de dados e de risco são minhas e estão registradas, com data e motivo, em [docs/DECISOES.md](docs/DECISOES.md). O trabalho seguiu etapas pequenas, cada uma parando para minha revisão antes da próxima.

### Como se encaixa no iFood pra Comer Fora

O produto não inventa benefício: usa só as mecânicas que o Comer Fora já tem (2 por 1 na primeira visita, cortesia, cartela de selos digital e "Mostre a tela ao atendente"). O que ele acrescenta é o canal: hoje a oferta fica numa aba que a pessoa precisa ir procurar, e o convite a leva até quem já gosta da comida e mora perto, no momento em que a atenção é de graça (a tela de acompanhamento do pedido). Quem escaneia o QR já sentado não gasta o 2 por 1, como no Comer Fora real: ganha o selo e um convite para voltar num horário tranquilo.

### Como provamos que funciona

Sempre existe um **grupo de controle**: 20% dos clientes nunca recebem o convite, mas continuam sendo medidos. O painel compara quem recebeu com quem não recebeu, entre clientes que passaram nas mesmas regras. Os números principais são as **visitas a mais** (a diferença entre os dois grupos) e a **variação do delivery** contra o controle, o guarda-corpo que mostra se o convite está trocando delivery por salão. Como o protótipo não tem clientes reais, um simulador previsível gera 4 semanas de dados, e todo número simulado aparece com a etiqueta "simulado".

### Riscos e como o produto trata

- **IA inventar ofertas, preços ou horários:** formato fechado com itens do cardápio, validador de conteúdo e aprovação humana.
- **Canibalizar o delivery:** o convite aparece só depois do pedido confirmado e vale para outro dia; prioridade para quem está pedindo menos; o guarda-corpo mede a variação contra o controle.
- **Lotar a cozinha no pico:** convite e bônus só em horário tranquilo, e o painel mede a parte das visitas que caiu nesses horários.
- **Benefício que destrói a margem:** trava de margem para o 2 por 1, a cortesia e o prêmio, e teto diário de benefícios.
- **Fraude no check-in:** QR assinado, GPS no botão de check-in, palavra do dia, data e hora na tela do benefício, um 2 por 1 por cliente e alerta para aparelhos com várias contas.
- **Privacidade (LGPD):** dois consentimentos separados e não marcados, o benefício nunca depende do consentimento de marketing, sem CPF. Só dados fictícios.

### Segurança

- **Nenhum segredo no Git ou no navegador.** Toda chamada à IA e ao banco acontece no servidor. O repositório tem só um `.env.example` sem valores.
- **RLS ligado em todas as tabelas, sem nenhuma regra de acesso:** a chave pública não lê nem escreve nada direto do navegador.
- Validação com zod em todas as entradas das Server Actions e limite de chamadas guardado no banco.
- O material de referência (vídeos e prints do app real) nunca entrou no repositório.

### Stack

Next.js 16 (App Router), React 19, TypeScript estrito, Tailwind CSS 4, Supabase (Postgres), Claude via Vercel AI Gateway com o SDK oficial da Anthropic, zod, Vitest e Vercel.

### Como rodar

Você precisa de Node 20 ou mais novo e de um projeto Supabase.

```bash
npm ci
cp .env.example .env.local    # preencha as chaves
npx supabase link            # liga a pasta ao seu projeto Supabase
npx supabase db push          # aplica as migrações de supabase/migrations
npm run seed                  # cria os dados fictícios
npm run dev
```

Sem a chave da IA, o produto funciona do mesmo jeito, com os textos padrão.

### Testes

```bash
npm test        # regras de negócio, um teste por cenário, validação da IA, painel e simulador
npm run lint
```

### Estrutura

```text
app/            telas do cliente, do restaurante e do modo demo, e as Server Actions
components/     peças de interface
lib/
  regras/       regras de negócio, sem IA, com testes (config.ts concentra os números)
  ia/           as quatro funções de IA, validação e texto padrão
  servidor/     acesso ao banco, check-in, convites, simulação e limites
  simulador/    simulador de 4 semanas
prompts/        prompts versionados
supabase/       migrações
scripts/seed/   dados fictícios
docs/           decisões, prompts, referências visuais e capturas
```

---

## English

# Convite pro Salão

**Convite pro Salão** ("Invitation to the dining room") is a prototype for iFood Comer Fora, iFood's dine-out product. It takes the offers Comer Fora already has (2-for-1 on the first visit, a free item and a digital stamp card) to people who order delivery from a restaurant every week and live nearby, at the times when that restaurant has empty tables.

The core idea: iFood is the only one that knows, at the same time, **who orders from which restaurant, how often and from where**. Convite pro Salão turns that into Comer Fora's acquisition channel inside delivery: the invitation shows up on the order tracking screen, after the order is confirmed, and is meant for another day.

> Case prototype for iFood's GenAI 2027 hiring process (AI Builder track). All data is fictitious. This is not an official iFood product and uses no internal company data.

**Live prototype:** [convite-pro-salao.vercel.app](https://convite-pro-salao.vercel.app)

### What it does

The home page offers three tracks: the product in 3 minutes, the restaurant side in 2 minutes, and five scenarios. A "Backstage" panel next to every screen explains what the system decided and why, with a guided script.

- **Customer (phone screen):** the full delivery order, the invitation as a card on the tracking screen, the restaurant's Comer Fora page with the 2-for-1, the quiet-hours bonus and the stamp card, check-in through the dining room QR code (or a button that checks GPS), the daily word, two separate consents, the first stamp and the "show this screen to the staff" ticket. No code and no ID number, as in the real app for independent restaurants.
- **Restaurant (desktop):** occupancy heat map, an AI copilot that suggests the campaign, an editable campaign with every rule checked and a margin lock, AI-written materials and a single QR display, printed once.
- **Results:** extra visits driven by the invitation and the delivery change against a control group, side by side, plus first-visit rate, share of visits in quiet hours, repeat visits, cost per extra visit, funnel, suspicious check-ins and an AI weekly summary.
- **Demo mode:** a clock to simulate day and time, "Simulate 4 weeks", "Reset data" and "Restart my demo". Each visitor gets their own copy of every demo customer and their own campaign.

### How AI is used, honestly

**In the product.** AI appears in four places: the dining room diagnosis with a suggested campaign, the in-store materials, the invitation message and the results summary. In all of them the model is treated as an untrusted component. **Offers, time slots and who gets invited are decided by fixed, tested rules in code.** AI output is JSON validated with zod plus a content check: any amount, percentage, day, time, menu item or promotion that is not in the approved campaign discards the text. On failure it retries once with the errors, then falls back to a template written in code, and the screen shows which one was used. Every call is logged with its prompt version, and calls are rate limited per visitor, per IP and in total.

**In the process.** I came up with Convite pro Salão and built it end to end with Claude Code, an AI agent, guided by a detailed plan ([CLAUDE.md](CLAUDE.md)) with the business rules, stages and definition of done. Product, data and risk decisions are mine and are logged with date and reasoning in [docs/DECISOES.md](docs/DECISOES.md). The work moved in small stages, each one stopping for my review.

### How it fits iFood Comer Fora

It invents no new benefit: it only uses mechanics Comer Fora already has. What it adds is the channel, reaching people who already like the food and live nearby, at a moment when their attention is free. Someone who scans the QR code already seated does not spend the first-visit 2-for-1: they get a stamp and an invitation to come back in quiet hours.

### Measuring it

There is always a **control group**: 20% of customers never get the invitation but are still measured. The dashboard compares both groups among customers who passed the same rules. The headline numbers are **extra visits** (the gap between the groups) and the **delivery change** against control, the guardrail that shows whether dine-in is cannibalizing delivery. With no real customers, a deterministic simulator produces 4 weeks of data, and every simulated number is labeled as such.

### Stack

Next.js 16 (App Router), React 19, strict TypeScript, Tailwind CSS 4, Supabase (Postgres), Claude through the Vercel AI Gateway using the official Anthropic SDK, zod, Vitest and Vercel.

### Running locally

You need Node 20+ and a Supabase project.

```bash
npm ci
cp .env.example .env.local    # fill in the keys
npx supabase link            # links the folder to your Supabase project
npx supabase db push          # applies supabase/migrations
npm run seed                  # creates the fictitious data
npm run dev
```

Without an AI key the product still works, using the template texts.
