<p align="center">
  <a href="#português">Português</a> · <a href="#english">English</a>
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-12110e?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-12110e?logo=react&logoColor=61dafb">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-12110e?logo=typescript&logoColor=3178c6">
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Postgres-12110e?logo=supabase&logoColor=3ecf8e">
  <img alt="Claude" src="https://img.shields.io/badge/IA-Claude-12110e?logo=anthropic&logoColor=white">
  <img alt="Testes" src="https://img.shields.io/badge/testes-111%20unit-1e7a4d">
</p>

---

## Português

# Convite pro Salão

**Convite pro Salão** é um protótipo para o iFood Comer Fora. Ele convida quem pede delivery de um restaurante toda semana, e mora perto, a conhecer o salão no horário em que o restaurante tem mesa sobrando, com um desconto que cabe na margem dele.

A ideia central: o iFood é o único que sabe, ao mesmo tempo, **quem pede de qual restaurante, com que frequência e de onde**. Esse dado vira um convite certeiro, mostrado depois do pedido confirmado, para não atrapalhar a venda do dia.

> Protótipo de case para o processo seletivo GenAI 2027 do iFood (trilha AI Builder). Todos os dados são fictícios. Não é um produto oficial do iFood e não usa nenhum dado interno da empresa.

**Protótipo no ar:** [convite-pro-salao.vercel.app](https://convite-pro-salao.vercel.app)

### Como é por dentro

<table>
  <tr>
    <td><img src="docs/assets/telas/convite-pos-pedido.jpg" alt="Convite na tela de acompanhamento do pedido" width="220"></td>
    <td><img src="docs/assets/telas/detalhe-do-convite.jpg" alt="Detalhe do convite com dias e comparação delivery x salão" width="220"></td>
    <td><img src="docs/assets/telas/checkin-com-desconto.jpg" alt="Check-in pelo QR da mesa com desconto aplicado" width="220"></td>
  </tr>
  <tr align="center">
    <td>Convite depois do pedido</td><td>Detalhe e economia</td><td>Check-in com desconto</td>
  </tr>
</table>

<table>
  <tr>
    <td><img src="docs/assets/telas/copiloto.jpg" alt="Copiloto do restaurante com diagnóstico da IA e campanha editável" width="440"></td>
    <td><img src="docs/assets/telas/resultados.jpg" alt="Painel de resultados com teste x controle" width="440"></td>
  </tr>
  <tr align="center">
    <td>Copiloto do restaurante</td><td>Resultados: teste x controle</td>
  </tr>
</table>

### O problema

Segundo o briefing do case (números fictícios fornecidos pelo iFood), só 20% dos restaurantes ativos divulgam o Comer Fora no salão, e 75% dos 400 mil parceiros operam só com delivery. Do lado do restaurante, o salão fica vazio em alguns dias e horários, e o desconto, quando existe, vai para todo mundo, inclusive para quem viria de qualquer jeito. Do lado do cliente, falta um motivo concreto para sair de casa: com frete grátis e cupom, o delivery parece sempre mais vantajoso.

### O que já funciona

- **Cliente (tela de celular):** pedido de delivery, convite na tela de acompanhamento, comparação em reais entre delivery e salão, "Meus convites" e check-in pelo QR da mesa, com a palavra do dia, e o desconto aplicado. Quem chega sem convite também faz check-in e ganha um convite de volta para um horário vazio.
- **Restaurante (tela de computador):** mapa de calor da ocupação, copiloto de IA que encontra os horários vazios e sugere uma campanha editável, quadro com cada regra conferida (verde ou vermelho), palavra do dia para a equipe, materiais para o salão e um display de mesa com QR que se imprime uma vez só: ele não leva valor nem horário, e a oferta do momento aparece no app.
- **Resultados:** visitas a mais geradas pelo convite, variação do delivery contra o grupo de controle, funil, segunda visita, custo por visita a mais e check-ins suspeitos.
- **Modo demo:** escolha de persona, relógio para simular dia e hora, "Simular 4 semanas", "Resetar dados" e "Recomeçar minha demo", que volta só o seu Lucas ao começo para ver o convite de novo. Cada visitante do link ganha o seu próprio Lucas (o cliente da demo), então várias pessoas podem testar ao mesmo tempo.

### Como a IA entra, com honestidade

Há duas camadas, e é importante separar.

**No produto.** A IA está em quatro pontos: o diagnóstico do salão com a campanha sugerida, os materiais de divulgação, a mensagem do convite e o resumo dos resultados. Em todos, a IA é tratada como um componente não confiável:

- **Quem decide valor, horário e quem recebe o convite é uma regra fixa no código**, com testes. A IA sugere e escreve, e nada vai ao ar sem a aprovação do restaurante.
- A resposta volta em JSON e passa por **validação com zod e por uma conferência de conteúdo**. Qualquer valor em reais, porcentagem, dia ou horário que não bata com a campanha descarta o texto.
- Se falhar, a IA tenta **uma vez de novo**, recebendo os erros. Se falhar outra vez, entra um **texto padrão** escrito em código. A tela mostra um selo dizendo se o texto veio da IA ou do padrão.
- Toda chamada vai para a tabela `ai_logs`, com a versão do prompt. Os prompts ficam versionados em [`prompts/`](prompts) e a evolução está em [docs/PROMPTS.md](docs/PROMPTS.md).
- Há **limite de chamadas** por visitante, por IP e no total. Acima do limite, o produto usa o texto padrão e continua funcionando.

**No processo.** Eu idealizei o Convite pro Salão e o construí de ponta a ponta com o Claude Code, um agente de IA, guiado por um plano detalhado ([CLAUDE.md](CLAUDE.md)) com as regras de negócio, as etapas e os critérios de pronto. As decisões de produto, de dados e de risco são minhas e estão registradas, com data e motivo, em [docs/DECISOES.md](docs/DECISOES.md). O trabalho seguiu etapas pequenas, cada uma parando para minha revisão antes da próxima.

### Como se encaixa no iFood pra Comer Fora

O 2 por 1 do Comer Fora traz quem ainda não conhece o restaurante, a partir da busca no app. O Convite pro Salão fala com outro público: quem já pede delivery daquele restaurante e mora perto, e só nos horários em que o salão está vazio. Os dois usam o mesmo check-in pelo QR da mesa. E, como no Comer Fora, quem escaneia o QR já sentado não gasta uma oferta de primeira visita: ganha um convite para voltar num horário vazio.

### Como provamos que funciona

Sempre existe um **grupo de controle**: 20% dos clientes nunca recebem o convite, mas continuam sendo medidos. O painel compara quem recebeu com quem não recebeu, entre clientes que passaram nas mesmas regras. Os números principais são as **visitas a mais** (a diferença entre os dois grupos) e a **variação do delivery** contra o controle, o guarda-corpo que mostra se o convite está trocando delivery por salão. Como o protótipo não tem clientes reais, um simulador previsível gera 4 semanas de dados, e todo número simulado aparece com a etiqueta "simulado".

### Riscos e como o produto trata

- **IA inventar descontos ou horários:** formato fechado, validador de números e aprovação humana.
- **Canibalizar o delivery:** o convite aparece só depois do pedido confirmado e vale para outro dia; prioridade para quem está pedindo menos; o guarda-corpo mede a variação.
- **Desconto que destrói a margem:** só em horário vazio, com teto por visita, teto diário e trava de margem mínima.
- **Fraude no check-in:** QR fixo e assinado, palavra do dia que o atendente fala ao cliente (quem só tem a foto do QR não sabe), um uso por cliente por campanha e alerta para aparelhos com várias contas.
- **Privacidade (LGPD):** dois consentimentos separados, e o desconto nunca depende do consentimento de marketing. Só dados fictícios.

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
npm test        # regras de negócio, validação da IA, painel e simulador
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

**Convite pro Salão** ("Invitation to the dining room") is a prototype for iFood Comer Fora, iFood's dine-out product. It invites people who order delivery from a restaurant every week, and live nearby, to visit the dining room at the times when the restaurant has empty tables, with a discount that fits the restaurant's margin.

The core idea: iFood is the only one that knows, at the same time, **who orders from which restaurant, how often and from where**. That turns into a well-aimed invitation, shown after the order is confirmed so it never gets in the way of today's sale.

> Case prototype for iFood's GenAI 2027 hiring process (AI Builder track). All data is fictitious. This is not an official iFood product and uses no internal company data.

**Live prototype:** [convite-pro-salao.vercel.app](https://convite-pro-salao.vercel.app)

### What it does

- **Customer (phone screen):** delivery order, an invitation on the order tracking screen, a side-by-side price comparison of delivery versus dining in, saved invitations, and check-in through the table QR code, with the daily word, and the discount applied.
- **Restaurant (desktop):** occupancy heat map, an AI copilot that finds the empty time slots and suggests an editable campaign, a board with every business rule checked, a daily word for the staff, in-store materials and a table display with a QR code that is printed once: it carries no price or time, and the current offer shows up in the app.
- **Results:** extra visits driven by the invitation, delivery change against a control group, funnel, repeat visits, cost per extra visit and suspicious check-ins.
- **Demo mode:** persona picker, a clock to simulate day and time, "Simulate 4 weeks", "Reset data" and "Restart my demo", which resets only your own demo customer so the invitation shows up again. Each visitor gets their own copy of the demo customer, so many people can test at once.

### How AI is used, honestly

**In the product.** AI appears in four places: the dining room diagnosis with a suggested campaign, the in-store materials, the invitation message and the results summary. In all of them the model is treated as an untrusted component. **Discount, time slots and who gets invited are decided by fixed, tested rules in code.** AI output is JSON validated with zod plus a content check: any amount, percentage, day or time that does not match the approved campaign discards the text. On failure it retries once with the errors, then falls back to a template written in code, and the screen shows which one was used. Every call is logged with its prompt version, and calls are rate limited per visitor, per IP and in total.

**In the process.** I came up with Convite pro Salão and built it end to end with Claude Code, an AI agent, guided by a detailed plan ([CLAUDE.md](CLAUDE.md)) with the business rules, stages and definition of done. Product, data and risk decisions are mine and are logged with date and reasoning in [docs/DECISOES.md](docs/DECISOES.md). The work moved in small stages, each one stopping for my review.

### How it fits iFood Comer Fora

Comer Fora's 2-for-1 brings in people who don't know the restaurant yet, from search in the app. Convite pro Salão targets a different group: people who already order delivery from that restaurant and live nearby, and only at the times when the dining room is empty. Both use the same table QR check-in.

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
