# Decisões

Registro das decisões importantes do projeto: data, o que foi decidido e por quê.

---

## 11/12/2026: repositório git próprio para o case

**Decisão:** criar um repositório git dentro de `case-ifood/`, com a branch `main`.
**Por quê:** a pasta estava dentro de um repositório git que cobre toda a pasta pessoal do Samuel (sem commits). Commitar ali misturaria o case com arquivos pessoais. Um repositório próprio também facilita publicar no GitHub e ligar na Vercel depois.

## 11/12/2026: Next.js 16 com Tailwind 4

**Decisão:** usar a versão que o `create-next-app` instala hoje: Next.js 16.5.1, React 19.3, Tailwind CSS 4.3, TypeScript, App Router, sem pasta `src/`, alias `@/*`.
**Por quê:** segue a stack da seção 5. A versão atual muda algumas convenções em relação a versões antigas; o arquivo `AGENTS.md` gerado pelo Next aponta para a documentação local em `node_modules/next/dist/docs/`, que será consultada antes de escrever código.

## 11/12/2026: material de referência fora do repositório

**Decisão:** mover a pasta `prints/` para `referencias/prints/` e ignorar `referencias/` inteira no git.
**Por quê:** o CLAUDE.md espera os prints nesse lugar, e o material tem dados reais (CPF, nome, endereço, marcas de restaurantes) que não podem ir para um repositório público.

## 11/12/2026: `.env.example` versionado

**Decisão:** o `.gitignore` padrão do Next ignora todos os arquivos `.env*`; foi adicionada a exceção `!.env.example`.
**Por quê:** o `.env.example` (sem valores) precisa estar no repositório para quem clonar saber quais variáveis preencher. Os `.env` com valores reais continuam ignorados.

## 11/12/2026: projeto fora do iCloud

**Decisão:** mover o projeto de `~/Documents/Dev/case-ifood` para `~/Projetos/case-ifood`.
**Por quê:** a pasta Documentos é sincronizada com o iCloud com "otimizar armazenamento" ligado e o disco está 90% cheio. O macOS tirava do disco milhares de arquivos do projeto (inclusive o `node_modules`), e o Next e o TypeScript travavam esperando o download. Fora do iCloud o problema some.

## 11/12/2026: fonte DM Sans

**Decisão:** usar a DM Sans (Google Fonts, licença livre) em todo o produto.
**Por quê:** o app usa uma fonte própria, que não podemos usar. A DM Sans é geométrica e arredondada, parecida o bastante para o protótipo parecer parte do app.

## 11/12/2026: ícones com lucide-react

**Decisão:** usar a biblioteca `lucide-react` para os ícones.
**Por quê:** ícones de traço fino, parecidos com os do app, sem precisar desenhar SVG à mão nem usar ícones de marca.

## 11/12/2026: valores em reais com e sem centavos

**Decisão:** em texto corrido, valores redondos aparecem sem centavos ("R$ 15"); em recibos e resumos de valores, sempre com centavos ("- R$ 15,00").
**Por quê:** segue o app de referência, que usa "R$ 10" nos textos de cupom e "- R$ 10,00" no resumo de valores.

## 11/12/2026: moodboard com dados fictícios fixos

**Decisão:** o moodboard usa dados estáticos em `lib/demo/moodboard.ts` (Lucas, Pizzaria Forno da Vila, R$ 52,78 no delivery contra R$ 31,80 no salão). Ticket médio de R$ 68, custo médio de R$ 30 e margem mínima de 30% foram escolhidos para que R$ 15 passe na trava de margem (34%) e R$ 20 seja bloqueado (26%), mostrando a trava funcionando.
**Por quê:** a Etapa 1 é só visual. Esses números serão substituídos pelos do banco e das regras nas Etapas 2 e 3.

## 11/12/2026: direção visual escolhida (opção E, mistura)

**Decisão:** seguir com a opção E do moodboard, uma mistura das quatro direções:
- **Convite** (tela de acompanhamento): o cartão da direção A, discreto, como mais um cartão da pilha pós-pedido.
- **Detalhe do convite:** topo de página de restaurante da A, economia em destaque e dois recibos lado a lado (delivery hoje e salão) da B, e escolha de dia e horário da D.
- **Copiloto do restaurante:** portal com menu lateral da A, diagnóstico da IA visível, barra de desconto com a trava de margem da B, mapa de calor e quadro de regras.

**Por quê:** a A faz o convite parecer nativo e não atrapalha o acompanhamento do pedido. Os recibos da B respondem direto à dor de "o delivery parece sempre mais vantajoso". A escolha de dia da D resolve o "quando" sem tela extra. E a trava de margem em reais mostra para o restaurante (e para o avaliador) que o desconto passa por uma regra do código, não pela IA. A direção C ficou de fora porque exigiria regras novas (selo de 2ª visita), que não estão no plano.

## 11/12/2026: opção E, versão 2 (menos cara de IA, tom do app)

**Decisão:** refazer a opção E seguindo o guia de tom e de estética do `docs/REFERENCIAS.md`:
- Convite em formato de cartão de benefício ("Convite pro salão", "R$ 15 pra conhecer o salão", etiquetas "Ter e Qua" e "18h às 20h"), sem parágrafo explicando e sem botões "Agora não"/"Ver convite".
- Detalhe com três blocos que já existem no app: "Benefício pra você", "Quando ir" (como na reserva de mesa) e "Resumo de valores". Regras escondidas em "Regras ▾".
- **Comparação com o delivery em tom neutro:** o total do salão é o destaque; o valor do delivery aparece numa linha cinza de referência ("No delivery de hoje foram R$ 52,78, com entrega e serviço. No salão, R$ 20,98 de economia."). Sem preço riscado e sem "a menos".
- Copiloto sem ícone de brilho nem cores de "assistente": a sugestão da IA aparece num bloco cinza com o rótulo "Sugestão do copiloto", o mapa de calor em tons de cinza com os horários da campanha marcados em vermelho e as regras numa lista simples.

**Por quê:** o Samuel achou a versão 1 com "cara de IA" e fora da estética do iFood, e apontou o risco de o convite parecer desvalorizar o pedido de delivery de hoje. O app nunca compara um canal com outro: trata benefício como presente. A regra 6.4 continua atendida (os dois valores e a economia aparecem), só que como referência, não como argumento.

## 11/12/2026: opção E, versão 3 (ajustes do Samuel)

**Decisão:**
- O convite na tela de acompanhamento volta a ser o da direção A ("Lucas, que tal conhecer o salão?", com o motivo do convite e os botões "Agora não" e "Ver convite").
- No detalhe, o "Resumo de valores" vira **"O mesmo pedido no salão"**, com três linhas: "No delivery, hoje: R$ 52,78", "No salão, com o convite: R$ 31,80" e "Você economiza: R$ 20,98", mais uma nota curta explicando de onde vem a diferença (sem taxa de entrega nem de serviço, e R$ 15 de desconto).
- O ícone de IA (brilho numa bolinha roxa) volta ao copiloto, no bloco "Sugestão do copiloto" e no botão "Analisar meu salão".

**Por quê:** o Samuel preferiu o cartão anterior, não entendeu a conta na versão 2 (a lista começava pelo subtotal e o delivery só aparecia numa frase no fim) e achou o ícone de IA mais simpático. A conta em três linhas compara direto os dois totais do mesmo pedido, que é o que a regra 6.4 pede.

## 11/12/2026: Etapa 2, banco de dados e seed

**Decisões:**
- **Projeto Supabase próprio**, `convite-pro-salao`, em São Paulo (`sa-east-1`), separado do projeto North do Samuel.
- **Migrations versionadas** em `supabase/migrations/` (tabelas e segurança), aplicadas pela integração do Supabase.
- **Ids em texto.** O seed usa ids legíveis (`rest_forno_da_vila`, `cli_lucas`, `ped_00001`), o que facilita mostrar o banco na apresentação. O que o fluxo cria recebe um uuid.
- **`dia_semana` de 0 (domingo) a 6 (sábado)**, igual ao JavaScript.
- **Campos além da seção 8.1, e por quê:**
  - `restaurants.cardapio`: os pedidos e o convite precisam de pratos e preços.
  - `delivery_orders.status`: a regra 6.2 exige "pedido confirmado".
  - `campaigns.desconto_maximo` e `campaigns.teto_diario_usos`: vêm das regras 6.3 (desconto máximo por visita) e 6.5 (teto diário de descontos usados).
  - `invites.delivery_order_id`: liga o convite ao pedido que o gerou, para a comparação da regra 6.4.
  - `redemptions.campaign_id` e `customer_id`, com `unique`: o banco também garante "um uso por cliente por campanha" (6.5).
  - `simulado` em convites, check-ins e usos: o painel marca os números do simulador (8.3).
  - `ai_logs.modelo` e `ai_logs.erro`: ajudam a investigar falhas da IA.
- **Segurança:** RLS ligado em todas as tabelas e nenhuma regra de acesso. Não há login, então todo acesso passa pelo servidor do Next com a chave secreta. A chave pública não lê nada direto do navegador.
- **Função `limpar_dados()`**, que só o servidor pode chamar, apaga tudo. É usada pelo seed e será usada pelo botão "Resetar dados".
- **Seed com sorteio de semente fixa:** os dados saem iguais toda vez. Só as datas acompanham o dia em que o seed roda, para "últimos 60 dias" sempre fazer sentido.
- **Restaurantes:** 7 com salão e 3 só de delivery (lembrando o dado do briefing de que 75% dos parceiros operam só com delivery).
- **Lucas forçado no grupo de teste.** Os outros 299 clientes são sorteados (80/20). Sem isso, a demo poderia cair no grupo de controle e não mostrar o convite.
- **Quatro clientes no mesmo aparelho** (`disp_compartilhado_01`), para demonstrar o alerta de check-in suspeito (6.5).
- **Campanhas, convites, check-ins, consentimentos e logs de IA começam vazios.** Eles nascem do fluxo das próximas etapas.

## 11/12/2026: Etapa 3, regras de negócio

**Decisões do Samuel:**
- **QR fixo e impresso**, no lugar do token que muda a cada 60 segundos (regra 6.5 original). Motivo: o restaurante imprime o QR uma vez e cola na mesa, sem precisar de uma tela por mesa. Para compensar:
  - O QR leva uma assinatura HMAC do id da mesa com o `QR_SECRET`. Ninguém consegue montar um QR válido para outra mesa ou outro restaurante.
  - Uma foto do QR usada de casa não dá vantagem: o desconto só vale na conta paga no salão, só no horário do convite e uma vez por campanha. Quem faz check-in de casa só gasta o próprio convite.
  - Continuam valendo o teto diário de usos e o alerta de aparelho com várias contas.
- **Check-in suspeito só gera alerta.** Quando o aparelho passa de 3 contas no dia, o check-in é marcado e aparece no painel, mas o desconto não é bloqueado (pode ser um casal no mesmo celular). Fica em `REGRAS.checkin.suspeitoBloqueiaDesconto`, para mudar na hora.
- **Faixa ociosa hora a hora.** Uma campanha só é aprovada se **cada** hora da faixa estiver abaixo de 40%. A média da faixa não basta.

**Decisões de implementação:**
- **Uma função pura por regra** em `lib/regras/`, sem banco e sem IA. Cada verificação devolve o motivo em texto, que é o que o copiloto e as telas vão mostrar.
- **Todos os números em `lib/regras/config.ts`.**
- **Dia e hora calculados sempre no fuso de São Paulo.** O servidor na Vercel roda em UTC, e terça 19h em São Paulo é 22h UTC.
- **A faixa da campanha inclui o início e exclui o fim.** "Das 18h às 20h" vale de 18:00 a 19:59.
- **A validade da campanha conta a partir da aprovação.** Exemplo: aprovada em 11/12 com 21 dias, vale até 01/01.
- **A sugestão de desconto da IA é arredondada para baixo, em reais inteiros, e limitada ao menor entre o teto e o limite da margem.** Com a Forno da Vila: limite da margem de R$ 17,60, sugestão de R$ 25 vira R$ 17.
- **Desempate na prioridade:** primeiro quem pede cada vez menos, depois quem mais pediu em 60 dias, depois o id, para o resultado ser sempre o mesmo.
- **Check-in fora do horário registra a visita, mas não dá desconto,** e a mensagem diz quando é o próximo horário do convite.
- **O seed usa as mesmas funções das regras** (sorteio de grupo e distância).
- **Testes com Vitest:** `npm test`, 76 testes.

## 11/12/2026: Etapa 4, telas do cliente

**Decisões do Samuel:**
- **O seed cria uma campanha de exemplo** já aprovada para a Forno da Vila (terça e quarta, 18h às 20h, R$ 15, 21 dias). Assim o fluxo do cliente funciona sozinho, antes de o copiloto da Etapa 5 existir.
- **Tela "Pedir de novo":** o Lucas repete o pedido de sempre. O pedido é gravado como confirmado e o convite é avaliado nesse momento, nunca antes.
- **Relógio da demo simples:** dia (próximos 7) e hora, guardados num cookie. Todas as regras usam a mesma função `agora()`, que lê esse cookie.
- **Convite de volta pelo QR com as regras que fazem sentido:** grupo de teste, campanha ativa, horário ocioso nos próximos 7 dias, sem convite nos últimos 7 dias e limite diário. Não pede 2 pedidos nem distância, porque a pessoa já está no salão.

**Decisões de implementação:**
- **Persona fixa no Lucas** nas telas do cliente. O seletor de persona fica para o modo demo (Etapa 6).
- **Convite idempotente:** recarregar a tela do pedido não cria um segundo convite.
- **"Agora não" só esconde o cartão.** O convite continua em "Meus convites".
- **`em_horario_ocioso` vem da ocupação do salão** naquele dia e hora, e não da campanha. Assim a métrica de eficiência mede o salão de verdade.
- **`ticket_reais` do uso é estimado pelo ticket médio do salão**, porque o protótipo não tem a conta real do restaurante.
- **O texto do convite ainda é o texto padrão** (seção 7.3). A IA entra na Etapa 5, com esse texto como fallback.
- **Cliente do Supabase sem tipos gerados do esquema:** cada consulta em `lib/servidor/dados.ts` declara o tipo que devolve.

## 12/12/2026: Etapa 5, telas do restaurante e IA

**Decisões do Samuel:**
- **IA pelo Vercel AI Gateway, e não direto pela API da Anthropic** (mudança na stack da seção 5). O código continua usando o SDK oficial da Anthropic, só troca o endereço e a chave. Vantagens: uma chave só, no mesmo painel do deploy, e na Vercel ele pode usar o token do próprio projeto. Variáveis novas: `AI_GATEWAY_API_KEY` e `AI_MODEL` (padrão `anthropic/claude-sonnet-5.5`), no lugar de `ANTHROPIC_API_KEY` e `ANTHROPIC_MODEL`.
- **Só uma campanha ativa por restaurante:** aprovar uma nova pausa a anterior.
- **Fotos de banco de imagens (Unsplash, licença livre)** no lugar dos blocos de cor. Só comida e um salão genérico, sem letreiro, marca ou restaurante real. As fotos são servidas pelo próprio Unsplash, como a licença pede.

**Decisões de implementação:**
- **Mesmo padrão nas 4 funções de IA:** JSON validado com zod, depois uma conferência de conteúdo (números, dias, horários, tamanho). Se falhar, uma nova tentativa mandando os erros de volta para a IA. Se falhar de novo, texto padrão. Toda chamada vai para `ai_logs` com a versão do prompt, se foi válida, se usou o padrão e o motivo do erro.
- **Na tela, um selo mostra se o texto veio da IA ou é o texto padrão.** Na demo, fica claro quando a IA está fora.
- **Os prompts ficam em `prompts/<função>.v1.md`** e são lidos em tempo de execução. O `next.config.ts` inclui essa pasta no deploy.
- **Diagnóstico sem IA (texto padrão):** pega as faixas vazias de pelo menos 2h, dando preferência ao jantar (18h às 22h); escolhe a mais vazia, corta em 2h e repete em todos os dias em que ela também é ociosa. Desconto de 75% do teto, ajustado pela margem; 21 dias; 10 convites por dia.
- **O que a IA sugere passa pelo mesmo validador da tela.** Desconto acima do permitido é ajustado e a tela mostra o ajuste. Faixa que não é ociosa de verdade, ou ocupação diferente da real, faz a resposta ser descartada.
- **Materiais:** qualquer valor em reais, porcentagem, horário, dia ou promoção (grátis, 2 por 1, brinde) que não seja da campanha faz o texto ser descartado. Hashtag também.
- **Convite:** a mensagem é gerada uma vez por cliente, campanha e origem, e reaproveitada (cache no próprio banco). Além das regras de números, palavras de pressão ("corra", "última chance") fazem o texto ser descartado.
- **Resumo semanal:** a IA só pode citar números que recebeu prontos. Qualquer outro número descarta o texto.
- **Esforço baixo (`effort: low`)** nas chamadas: são textos curtos e a tela precisa responder rápido.
- **Se a IA recusar o pedido, usamos o texto padrão.** Não há troca automática de modelo.
- **O quadro de regras do copiloto roda a mesma função (`validarCampanha`) na tela e no servidor.** A tela confere enquanto a Dona Márcia edita, e o servidor confere de novo antes de gravar.
- **QR das mesas:** fixo e assinado com `QR_SECRET` (o mesmo da Etapa 4), em SVG gerado no servidor, pronto para imprimir.

## 12/12/2026: Etapa 6, resultados e modo demo

**Decisões do Samuel:**
- **Efeito do convite no delivery: quase nenhum, e configurável.** Por padrão, o grupo de teste pede 1% menos delivery (`REGRAS.simulador.efeitoDelivery = -0.01`). Mudar para -0,08 faz o painel mostrar cerca de -7% e acender o alerta, para mostrar o guarda-corpo funcionando.
- **A simulação cobre todos os restaurantes com salão.** A Forno da Vila usa a campanha ativa dela; os outros usam a campanha que o diagnóstico sem IA sugeriria.
- **Taxas conservadoras:** 30% salvam o convite, 40% de quem salvou visita em até 30 dias, 3% visitam sem convite (nos dois grupos) e 25% de quem visitou volta. Tudo em `REGRAS.simulador`.

**Decisões de implementação:**
- **Tabela nova `elegiveis`:** quem passou em todas as regras do convite, menos a do grupo. É a base da comparação teste x controle: os dois grupos passaram pelas mesmas regras, e só o teste recebeu o convite. O fluxo ao vivo (pedido do cliente) também grava nela.
- **O simulador passa os pedidos reais do seed, das últimas 4 semanas, pelas mesmas regras do produto** (`verificarElegibilidade`). O sorteio decide só o comportamento do cliente (salvar, visitar, voltar). Ele é previsível: a mesma semente dá o mesmo resultado.
- **Na simulação, cada cliente recebe no máximo um convite por campanha.** Fica mais simples de ler o funil e não muda a conta da taxa de visita.
- **O Lucas fica fora da simulação**, para o fluxo ao vivo da demo continuar funcionando.
- **As campanhas simuladas ficam "pausadas" e marcadas como `simulado`.** Assim não interferem na campanha ativa de verdade, e o botão "Simular 4 semanas" pode apagar e refazer tudo sem tocar no resto.
- **Todo número que vem da simulação aparece com a etiqueta "simulado"** no painel.
- **Guarda-corpo do delivery:** cada cliente é comparado com ele mesmo. Para cada um, contamos os pedidos depois do convite e o que ele teria pedido no ritmo das 4 semanas anteriores. A variação é (teste: pedidos/esperado) dividido por (controle: pedidos/esperado), menos 1. A primeira versão comparava ritmos médios dos grupos e dava -28% só por ruído, com o efeito configurado em -1%.
- **O efeito no delivery é aplicado pela soma de cada grupo, sem sorteio por cliente.** Com um grupo de controle de ~30 clientes, o sorteio por cliente gerava variações de ±20% só por acaso, o que confundiria a apresentação. Os pedidos do seed depois do convite são marcados como `removido_simulacao` e o simulador gera os novos no ritmo de cada cliente. O mesmo vale para as visitas espontâneas.
- **O alerta do delivery só dispara com pelo menos 30 clientes no controle** (`amostraMinimaControle`). Abaixo disso, o painel mostra o número e avisa que é cedo para concluir. Na Forno da Vila sozinha, o controle tem só 8 clientes.
- **"Restaurantes ativos"** (seção 10) aparece só na visão iFood do modo demo: para a Dona Márcia, o número é sempre dela.
- **O resumo semanal agora recebe os números do painel novo** (visitas a mais, teste x controle, delivery, custo) e o prompt passou para a v2.
- **O simulador usa a hora do relógio da demo**, a mesma que o painel usa.
- **"Resetar dados" faz o mesmo que o `npm run seed`** e volta o relógio para a hora real.

## 13/12/2026: Etapa 7, revisão e publicação

**Decisões do Samuel:**
- **Um Lucas por visitante.** No link público, todos usariam o mesmo Lucas, e a regra de "um convite a cada 7 dias" bloquearia o convite de quem chegasse depois do primeiro avaliador. Agora o `proxy.ts` dá um id a cada visitante (cookie) e, na primeira visita, o servidor cria uma cópia do Lucas com o mesmo histórico de pedidos, movido para terminar 5 dias antes. As cópias (`cli_v_…`) ficam fora da simulação, do painel de resultados e da contagem de clientes próximos do copiloto.
- **"Simular 4 semanas" e "Resetar dados" ficam abertos, com limite.** Resetar também roda a simulação de novo, para o painel nunca ficar vazio.
- **Repositório público no GitHub, no estilo do north**, publicado na Vercel. Os commits usam o e-mail anônimo do GitHub, não o pessoal.

**Decisões de implementação:**
- **Limite de chamadas guardado no banco** (tabela `limites` e função `consumir_limite`, atômica), porque na Vercel cada pedido pode cair num servidor diferente. Conta por visitante, por IP e no total, com os números em `REGRAS.limites`. Acima do limite, a IA usa o texto padrão e registra o motivo no `ai_logs`; pedido, simular e resetar mostram um aviso. Se o contador falhar, o produto segue sem limite, em vez de parar.
- **Atalhos da demo para quem nunca viu o produto:** roteiro de teste na tela inicial; no convite salvo, "Demo: ir ao salão no próximo horário tranquilo" (leva o relógio para a próxima janela da campanha e abre o QR da mesa 7); depois do check-in, atalho para o painel da Dona Márcia.
- **Resultados e simulação sempre na hora real.** O relógio da demo vale para o check-in e o painel do dia, mas, se movesse os resultados, um avaliador que testou "terça 19h" veria números distorcidos.
- **Restaurante no celular:** o menu lateral vira uma barra no topo. A tela foi pensada para computador, mas o avaliador pode abrir no celular.
- **Teste com a IA fora do ar:** com uma chave inválida, as quatro funções responderam com o texto padrão em 1,3 segundo no total.

## 13/12/2026: ajustes depois do teste do Samuel no link público

O Samuel testou o link e trouxe dois materiais públicos do iFood pra Comer Fora (a página para consumidores e o post do blog de parceiros) e um display real de restaurante.

**Decisões do Samuel:**
- **Display de mesa permanente.** O QR já era fixo, mas o cartão impresso levava valor e horário da campanha. Mudou a campanha, o restaurante teria de imprimir de novo. Agora o impresso só tem o QR, o nome, a mesa e uma frase fixa. A oferta do momento aparece no app depois do escaneamento, como no kit real (que chega em 5 a 7 dias e fica na mesa). O texto com a oferta virou o "aviso do balcão", opcional, para lousa ou TV (prompt de materiais v3).
- **Palavra do dia no check-in**, antifraude que o próprio Comer Fora oferece. O atendente fala a palavra e o cliente digita no check-in. Quem tem só a foto do QR, em casa, não sabe a palavra.
  - A palavra muda todo dia e é diferente em cada restaurante. Sai de uma assinatura HMAC (restaurante + data de São Paulo) com o `QR_SECRET`, então não precisa ser guardada no banco.
  - Aceita maiúsculas e acentos ("Limão" e "limao" valem igual).
  - Aparece no painel da Dona Márcia. Na demo, o check-in mostra a palavra num botão tracejado, para o avaliador não travar.
  - No iFood real a adesão é opcional; aqui fica em `REGRAS.checkin.palavraDoDia` (ligada).
  - O check-in ganhou limite de tentativas (`REGRAS.limites.checkin`), que também impede chutar a palavra: são 40 palavras possíveis.
- **"Recomeçar minha demo".** As regras (um convite a cada 7 dias, um uso por campanha) faziam o convite não voltar, e "Resetar dados" apaga tudo de todo mundo. O botão novo apaga só o Lucas de quem clicou (pedidos, convites, check-ins e consentimentos saem em cascata) e volta o relógio para a hora real. Na próxima página, uma cópia nova do Lucas é criada. Fica na barra da demo, no modo demo e depois do check-in.
- **Link "Início"** na barra da demo do cliente e no menu do restaurante no celular.

**Correção encontrada no teste:** depois de um erro no check-in (por exemplo, palavra errada), o React limpava o formulário: a caixa de consentimento aparecia desmarcada, mas o botão continuava ativo. O formulário agora envia sem limpar, e a pessoa corrige só a palavra.

**Como o produto se encaixa no iFood pra Comer Fora real** (para a apresentação):
- O 2 por 1 do Comer Fora traz quem **ainda não conhece** o restaurante, a partir da busca no app. O Convite pro Salão fala com quem **já pede delivery e mora perto**, e só nos horários vazios. São complementares: o mesmo check-in, a mesma vitrine, públicos diferentes.
- O material diz que, quando a pessoa escaneia o QR já sentada, o app não gasta a oferta de primeira visita com quem já decidiu vir. É a mesma lógica da nossa segunda porta de entrada: quem chega sem convite ganha um convite de volta para um horário vazio, não um desconto na hora.
- O Comer Fora real é pago por mensalidade, sem comissão sobre o salão. O convite aparece só depois do pedido de delivery confirmado, então não tira comissão do iFood, e o grupo de controle mede se o delivery cai.

## 13/12/2026: virada para a v2, o canal do Comer Fora dentro do delivery

**O que aconteceu:** ao aprofundar a análise do iFood pra Comer Fora real (página para consumidores, blog de parceiros, vídeos e prints do app), vimos que o produto já tem a mecânica completa: 2 por 1 na primeira visita, cortesia e doce grátis, check-in pelo app ou pelo QR fixo do kit, código do cupom em "Meus cupons", cartela de selos e CRM 1:1. Aquisição e fidelidade ficam numa campanha só.

**O problema da v1:** criamos um desconto próprio em reais, que não existe no Comer Fora. O avaliador perguntaria por que inventar um benefício se o iFood já tem dois.

**Decisões do Samuel:**
- **Nova tese:** o Convite pro Salão vira o **canal de aquisição do Comer Fora dentro do delivery**. O problema real é distribuição: 2,5 milhões de usuários ativos contra 65 milhões no iFood (segundo o briefing), e as pessoas não conhecem o programa. O convite leva as ofertas que o restaurante já tem até quem já pede dele, no horário em que o salão tem mesa sobrando.
- **Só mecânicas reais:** 2 por 1 na primeira visita; bônus do horário tranquilo (cortesia de um item **ou** selo em dobro, à escolha do restaurante); cartela de selos com prêmio. A sugestão do Gemini de "isca" (bebida, entrada ou sobremesa) entrou como cortesia e como prêmio da cartela, mas só no horário tranquilo, porque no pico ela prende uma mesa que outro cliente usaria. "Segunda a quinta" fixo ficou de fora: o copiloto lê o mapa de calor de cada restaurante. Happy hour com menu executivo ficou como próximo passo (outro público e mexe no cardápio).
- **Dois tipos de convite** pelo histórico no salão: primeira visita (nunca fez check-in) e volta (cartela incompleta e sem visita recente).
- **Cantina italiana no lugar da pizzaria:** pizza é comida de delivery; massa fresca, vinho e ambiente são melhores à mesa. Restaurante: Cantina Nonna Rosa (fictício). Lucas passa a pedir lasanha.
- **Redesenho das telas do cliente**, fiel às referências, com o **fluxo completo do pedido** (início, loja, item, sacola, entrega, pagamento, acompanhamento) em vez de começar na sacola.
- **App de um lado, bastidores do outro:** nada de demo dentro do celular. Um painel ao lado mostra as decisões do sistema e guarda os atalhos da demo.
- **Fora do escopo, como próximos passos:** reserva de mesa integrada, happy hour para quem pede almoço no trabalho e a lista de restaurantes com salão que ainda não estão no Comer Fora.

**O que fica da v1:** convite depois do pedido confirmado, regras de distância e frequência, grupo de controle, simulador e painel de resultados, QR fixo, palavra do dia, consentimentos, um Lucas por visitante, limites e a forma de chamar a IA (validação, nova tentativa, texto padrão, log).

O CLAUDE.md foi reescrito (v2) com esse plano. A v1 continua no histórico do Git.

## 13/12/2026: cenários e roteiro guiado para o testador

**Contexto:** o protótipo da Etapa 9 só mostrava o caminho feliz do Lucas, e quem abre o link sozinho se perde entre cliente, restaurante e demo.

**Decisões do Samuel:**
- **Cinco cenários** num seletor dos bastidores: primeira visita (Lucas), volta (Carla), chegou sem convite (Rafael), não recebe convite (Bia, grupo de controle) e horário de pico. Cada um prova uma regra diferente e cria a sua própria cópia por visitante.
- **Falhas por botão:** palavra errada, cupom já usado, IA fora do ar e campanha bloqueada pela margem.
- **Roteiro guiado** no topo dos bastidores ("Faça" e "Repare"), que avança sozinho quando a pessoa age no celular. Fica fora do celular, para não quebrar a regra de ouro.
- **Três trilhas na página inicial**, com tempo estimado.

**Por quê:** o critério "solução funcionando sem depender do Samuel" exige que o avaliador saiba o que fazer e o que reparar. O roteiro também vira a apresentação de 8 minutos.

## 13/12/2026: o fluxo do restaurante independente, sem cupom com código

**O que aconteceu:** um vídeo novo do Samuel mostrou que o app tem dois fluxos. No restaurante independente, o check-in confere o GPS, soma um selo na cartela e mostra "Mostre a tela ao atendente" com "Check-in realizado". Não há código nem CPF. Nas redes com programa próprio, o app mostra cupons com código e pede o CPF no uso, porque o cupom é do programa de fidelidade da rede.

**Correção:** o REFERENCIAS.md dizia que o check-in real pedia CPF. Era o cadastro do programa da rede. Corrigido.

**Decisões do Samuel:**
- A Cantina Nonna Rosa segue o **fluxo do restaurante independente**: cartela primeiro, check-in, sucesso com o primeiro selo, "Mostre a tela ao atendente" e a cartela no perfil.
- Saem o cupom com código de 6 caracteres e a tela "Meus cupons". A tabela `coupons` vira `benefit_uses` (registro de cada uso) e entra `stamp_cards` (cartela com validade de 3 meses).
- **Antifraude como no app real:** GPS no botão de check-in (simulado), QR fixo da mesa, palavra do dia opcional, data e hora na tela do benefício e "Utilizou em dd/mm".
- **Sem CPF**, porque o restaurante independente não usa CPF no caixa. Os dois consentimentos continuam, apresentados como melhoria nossa de LGPD.

## 12/12/2026: banco da v2 no mesmo projeto e prêmio da cartela

**Banco:** o Supabase gratuito permite só 2 projetos ativos, e criar um terceiro falhou. Como ninguém tem o link ainda, o Samuel aprovou apagar as tabelas da v1 e recriar o esquema da v2 no mesmo projeto (migration `20261213200000_v2.sql`). As migrations da v1 ficam no histórico. O link público fica quebrado até a Etapa 14.

**Prêmio da cartela (decisão do Samuel):** o tiramisù já é a cortesia do horário tranquilo, então o prêmio da cartela passa a ser uma **pizza de burrata e presunto cru**, que só existe no salão. Dá um motivo a mais para voltar e não repete o bônus. Margem na visita do prêmio: (180 − 70 − 28) ÷ 180 = 46%, acima dos 30% mínimos.

**Seed:** a Cantina Nonna Rosa substitui a pizzaria da v1. Carla, Rafael e Bia entram como clientes fixos dos cenários, com grupo forçado (Bia no controle, os outros no teste). O simulador de 4 semanas passa para a Etapa 11, junto com as regras novas que ele usa.

**Ajuste de número:** o pedido do Lucas fica R$ 73,88 (lasanha R$ 64,90 + entrega R$ 7,99 + serviço R$ 0,99), e não R$ 74,80.

## 12/12/2026: regras da v2 (Etapa 11)

**Padrões aprovados pelo Samuel**, porque o CLAUDE.md não definia:
- **Benefício salvo vale 30 dias**, a mesma janela da métrica principal.
- **Convite fora do horário** (ex.: Lucas na sexta 20h): ganha o selo; o 2 por 1 não é gasto e fica guardado para uma visita no horário do convite.
- **Selo em dobro com a cartela em 4 de 5:** completa a cartela; o selo que sobra não passa para a próxima.
- **Teto diário atingido:** check-in e selo valem; só os benefícios ficam para outro dia. O prêmio da cartela sai mesmo assim, porque já foi conquistado.
- **Palavra do dia:** 5 tentativas por dia por cliente; depois, "Peça ajuda ao atendente".
- **Campanha sem validade:** vale até o restaurante pausar.

**Como ficou o código (`lib/regras/`):**
- `margem.ts` substitui `desconto.ts`: as três contas da trava (2 por 1, cortesia, selo em dobro) e a do prêmio. A sugestão da IA é conferida item a item; o que não serve é trocado por outro item do cardápio, com o motivo.
- `beneficios.ts` substitui `checkin.ts`: portas de entrada (QR ou GPS), palavra do dia, consentimento, 2 por 1, cortesia, selos, cartela e prêmio, teto diário e alerta de aparelho.
- `elegibilidade.ts` decide também o tipo de convite (primeira visita ou volta) e prioriza primeira visita, depois quem está pedindo menos.
- A cortesia do horário tranquilo vale para quem estiver no salão nesse horário, com ou sem convite (o 2 por 1 é que exige o convite de primeira visita).
- O simulador usa o mesmo motor de check-in do produto, em ordem de data, para a cartela e os limites saírem certos.
- O texto padrão do convite deixou de dizer "você pede daqui toda semana" e não usa artigo antes do prato ("Lasanha na mesa do salão"), porque o código não adivinha o gênero.

## 12/12/2026: fluxo do cliente e bastidores (Etapa 12)

**Rotas:** o cliente mora em `/app` (início, loja, item, sacola, pagamento, acompanhamento, Comer Fora, check-in, visita, atendente e perfil). O QR impresso continua em `/checkin/<mesa>?t=...`, porque o display já está "impresso". Saíram `/cliente` e `/demo` da v1. As telas do restaurante da v1 foram guardadas em `app/_restaurante_v1` (pasta privada, fora das rotas), porque não compilam com o banco novo; a Etapa 13 as refaz.

**Uma cópia por cenário e por visitante.** Cada cenário (Lucas, Carla, Rafael, Bia e o pico) ganha uma cópia própria do cliente, com pedidos, check-ins, selos e usos. As datas andam em semanas inteiras até perto de hoje, para os dias da semana continuarem os mesmos (Lucas pede às sextas, Carla não vem há 3 semanas). Um testador não atrapalha o outro, e "Recomeçar minha demo" apaga só as cópias de quem clicou.

**Relógio dos cenários:** Rafael começa no sábado às 13h10, já sentado na mesa 7, fora do horário tranquilo, para mostrar o selo sem bônus e o convite de volta. O cenário de pico põe o Lucas na sexta às 20h: ele ganha o selo, não ganha a cortesia e o 2 por 1 fica guardado para a terça (regra aprovada na Etapa 11).

**As decisões ficam no banco.** O pedido guarda em `delivery_orders.decisao_convite` o resultado da regra 6.2 com cada condição. O check-in guarda em `checkins.decisao` o resultado da regra 6.5, a porta (QR ou GPS) e a falha simulada. Os bastidores leem dali, então o que aparece é o que o sistema decidiu na hora, não uma explicação montada depois.

**Falhas da demo:** cada botão de falha (palavra errada, GPS longe, 2 por 1 já usado) vale para uma tentativa e depois se desliga sozinho. A palavra errada conta como tentativa de verdade, na tabela `limites`.

**Convite de volta vai direto para a carteira.** Quem chega sem convite (QR já sentado) recebe o convite de volta já salvo, porque está no salão e não vai "tocar num cartão" de acompanhamento.

**Texto do convite:** até a Etapa 13, o convite usa o texto padrão do código (7.3). Os bastidores dizem isso.

**Cartela vencida:** se a cartela passou de 3 meses sem completar, ela é encerrada (marcamos `concluida_em`) e o próximo check-in abre uma nova.

**Bastidores no celular:** a aba "Bastidores" fica presa na borda direita, no meio da tela, para não cobrir o cabeçalho nem a barra de botões.

## 12/12/2026: lado do restaurante e IA da v2 (Etapa 13)

**A campanha aprovada por um testador vale só para ele** (decisão do Samuel). A tabela `campaigns` ganhou a coluna `visitante`. A campanha da casa (do seed) tem `visitante` vazio e vale para todo mundo. Quando um testador aprova outra no copiloto, os convites das cópias dele passam a usar a dele, e os outros testadores continuam com a da casa. "Recomeçar minha demo" também apaga as campanhas de quem clicou.

**O copiloto escolhe itens pelo id do cardápio.** A IA recebe a ocupação, o cardápio com a margem de cada oferta já calculada pelo código (para não fazer conta) e o prato mais pedido no delivery. Ela devolve dias, horário, prato do 2 por 1, bônus, cartela e limite diário. O código confere cada hora contra a ocupação, cada id contra o cardápio e cada número da explicação contra os dados. Depois, a trava de margem (`ajustarSugestaoOfertas`) troca o que não couber e o bastidor diz o que mudou. O teto diário de benefícios sai do código: o limite de convites mais 25%.

**Materiais da v2:** roteiro do garçom, recado do restaurante (assinado pela Dona Márcia) e mensagem de CRM. Saíram o aviso do balcão e o post da v1. O display da mesa continua fixo, no código.

**Nenhum preço escrito pela IA.** Na v1 a conferência aceitava o valor do desconto. Na v2 qualquer "R$" ou porcentagem num texto da IA é recusado: a comparação de preço (6.4) é sempre mostrada pelo código. A conferência também recusa itens do cardápio que não estão na campanha, datas, dias e horários de fora e benefícios que a campanha não tem (por exemplo, "selo em dobro" numa campanha de cortesia).

**Cache do convite:** o texto que a IA escreveu fica no próprio convite (coluna `invites.texto_origem`, com a versão do prompt). O mesmo cliente, na mesma campanha e no mesmo tipo de convite, reaproveita o texto. Os bastidores do acompanhamento dizem "IA escreveu (convite.v3)" ou "texto padrão", com o motivo.

**"Simular IA fora do ar"** é um botão nos bastidores do cliente e do restaurante. Ele liga um cookie que vale até desligar (diferente das falhas de check-in, que valem uma tentativa), porque o testador quer ver o produto inteiro funcionando sem IA. Com ele ligado, o cache do convite é ignorado.

**"Campanha bloqueada pela trava de margem"** abre o copiloto com o 2 por 1 no prato mais caro (pizza de burrata, margem de 22% contra o mínimo de 30%). O botão "Aprovar" fica travado e o servidor confere de novo ao aprovar.

**Bastidores também no restaurante.** O portal do restaurante não é o app do cliente, mas a explicação do sistema (regra, IA, texto padrão) fica no painel lateral "Bastidores", como no cliente. O selo "Escrito pela IA" da v1 saiu da tela.

**Limpeza:** saíram as telas da v1 (`app/_restaurante_v1`), o simulador e o painel de resultados da v1. A Etapa 14 refaz resultados, simulador e resumo semanal com as métricas da v2. O `lib/ia/resumo.ts` foi só ajustado para compilar.

## 12/12/2026: um QR só por restaurante

**O que mudou:** o display tinha um QR diferente por mesa (10 na Nonna Rosa). Agora é um QR só, o mesmo em todas as mesas e no balcão, e a tela de materiais mostra um display só, para imprimir quantas cópias quiser. O QR abre `/checkin/<restaurante>?t=<assinatura>`, e a assinatura HMAC é do id do restaurante.

**Por quê** (observação do Samuel): o display é fixo e não muda com a campanha, então não faz sentido imprimir um diferente para cada mesa. É também como o kit do Comer Fora funciona: um QR do restaurante no display da mesa ou do balcão. Nenhuma regra usava o número da mesa: o QR só precisa provar que a pessoa está no salão, e a assinatura continua impedindo um QR montado para outro restaurante.

**Consequências:** o check-in pelo QR não grava mais a mesa (`checkins.table_id` fica vazio). A tabela `tables` continua no banco por enquanto, usada só pelo simulador, que a Etapa 14 refaz. Os atalhos dos bastidores dizem "Escanear o QR do salão".

## 12/12/2026: resultados, página inicial e revisão (Etapa 14)

- **A simulação é uma só para todos os visitantes.** "Simular 4 semanas" roda sobre a base fictícia de clientes, com uma cópia pausada da campanha da casa da Nonna Rosa. Os clientes dos cenários e as cópias de cada visitante ficam fora da medição: eles são da demo ao vivo. A simulação e o painel usam a hora real, não o relógio da demo, porque cada visitante pode estar com o relógio num dia diferente.
- **"Apagar a simulação" e "Resetar dados" são coisas diferentes.** Apagar tira só o que o simulador criou. Resetar recria o seed inteiro, inclusive a demo de quem estiver testando; por isso pede confirmação.
- **Os números do painel vêm só de `calcularResultados`,** a função testada da Etapa 11. A tela não calcula nada além de formatar.
- **Resumo semanal na v3 do prompt:** fala das ofertas reais da campanha e só sugere ajustes no que a campanha permite. Um texto que fale em desconto é descartado.
- **Página inicial com três trilhas** (produto em 3 minutos, restaurante em 2 minutos, cenários). A trilha do restaurante ganhou um roteiro guiado de 4 passos nos bastidores, no mesmo formato do roteiro do cliente.
- **As telas do celular esperam a próxima tela pronta** (`instant = false`) em vez de piscar "Carregando...". Elas leem cookies e o banco a cada pedido, então não há uma casca estática útil para mostrar antes. Isso também tirou o aviso do Next no modo dev.
- **Saíram do README as capturas da v1,** que mostravam o desconto. As novas entram quando o visual estiver aprovado.

## 12/12/2026: base fictícia maior para os resultados

**O que mudou:** o seed passou de 300 para 600 clientes fictícios, e 80% dos que moram a até 3 km pedem da Nonna Rosa (eram 35%). Os números ficam em `scripts/seed/dados.ts` (`TOTAL_CLIENTES` e `FREGUESES_NONNA_PERTO`). As taxas do simulador não mudaram.

**Por quê** (aprovado pelo Samuel): com a base antiga, 4 semanas davam só 21 convidados e 11 clientes no controle. O painel mostrava "+3 visitas", avisava que era cedo para concluir, e o alerta do delivery nunca podia disparar. Agora são 103 convidados contra 33 no controle: +10 visitas a mais (12,6% contra 3,0%), delivery estável e custo de R$ 42 por visita a mais.

**Bug encontrado no caminho:** as leituras em páginas de 1000 linhas não tinham ordem fixa, e o Postgres repetia ou pulava linhas entre as páginas. Com 10 mil pedidos, o delivery aparecia +18% nos dois grupos. Toda leitura paginada agora ordena por `id`. Isso também corrige o alcance do convite no copiloto.

## 12/12/2026: bastidores sem jargão e teste contra controle explicado

**O que mudou:**
- O roteiro guiado foi reescrito para servir de colinha na apresentação. O "Repare" de cada passo é uma frase que dá para falar em voz alta, e os passos formam uma história: o problema (Lucas nunca foi ao salão), o convite depois do pedido, as ofertas reais, o check-in, o selo e, no fim, a ponte para o lado do restaurante. O último passo do restaurante fecha com o número que prova o case.
- Os bastidores não usam mais números de seção ("Regra 6.2"), nomes técnicos ("seed", "HMAC", "cache") nem nomes de tabela. Cada etiqueta diz o que a regra faz: "Quem recebe o convite", "Trava de margem", "Horário tranquilo".
- A tela de Resultados ganhou o quadro "Como sabemos que funcionou", em três passos: quem usa, o sorteio e o número que prova. A conta é feita com os números do painel. Por exemplo: "Sem o convite, uns 3 dos 102 teriam ido. Foram 13: o convite trouxe 10 visitas a mais." A página inicial ganhou "Para quem", "O que faz" e "O número que prova".

**Por quê** (pedido do Samuel): o case pede "deixe claro quem usa e qual número mostra que funcionou". O avaliador não conhece o nosso plano nem os números das seções, e o roteiro também é a colinha da apresentação.

## 12/12/2026: resumo da semana no topo, com ajuste sugerido pela IA

- **O que:** o resumo da IA saiu do meio de Resultados e foi para o topo, gerado sozinho e guardado no banco (`resumos_semana`), para não chamar a IA a cada visita. Ele traz um ajuste da campanha com o efeito estimado e dois botões: "Aceitar" (vira uma campanha nova do testador, conferida pelas regras, e os materiais são refeitos) e "Ajustar no copiloto" (abre o copiloto já preenchido com o ajuste, para editar antes de aprovar).
- **Muda a regra 7.4:** antes, "a IA não calcula nada". Agora a IA **estima** o efeito do ajuste (um palpite, com etiqueta "estimativa da IA"), mas continua sem calcular os números do painel nem a margem: isso segue no código. O ajuste vem de uma lista fechada, e o código confere o tamanho dele, a trava de margem, o horário tranquilo e se a estimativa é plausível.
- **Por quê:** a Dona Márcia não tem tempo para planejar. Com o próximo passo pronto, ela só decide. O controle continua o mesmo do copiloto: a IA sugere, as regras conferem, a pessoa aprova.
- **Cuidado:** "Aceitar" só funciona se a campanha ainda é a mesma de quando a IA sugeriu. Se mudou, o app pede para gerar o resumo de novo.

## 12/12/2026: dimensionamento contra a meta de 5 milhões

- **O que:** uma conta de funil, em três cenários, de quantos usuários ativos a mais o convite traz por ano (`docs/DIMENSIONAMENTO.md`, valores em `lib/regras/dimensionamento.ts`, `npm run dimensionar`).
- **Resultado:** no cenário base, cerca de 130 mil por ano, uns 11% da lacuna de 2,5 mi em 2 anos (de 1% a 62% entre os cenários). Preferimos mostrar o número honesto: o convite é um canal barato entre vários, e a alavanca maior é a cobertura de restaurantes no Comer Fora.
- **Por quê:** o avaliador vai perguntar "quanto isso ajuda na meta?". Com as premissas à vista e editáveis, o Samuel muda um número na hora e mostra o efeito.

- **Revisão (mesmo dia):** o Samuel lembrou que a meta não depende de um restaurante só. A conta passou a considerar que cada cliente tem mais de um restaurante de sempre (1, 2 e 2 nos três cenários), e cada um é uma chance de convite: entra a chance de pelo menos um estar no Comer Fora. O cenário base subiu para cerca de 245 mil por ano (20% da lacuna em 2 anos).

## 13/12/2026: ponte visível entre a campanha do restaurante e o celular do Lucas

- **O que:** a ligação já existia (a campanha que o visitante aprova no copiloto passa a valer no celular dele), mas não aparecia. Agora ela aparece nos dois sentidos, sempre nos bastidores, nunca dentro do celular:
  - **Restaurante para celular:** no topo dos bastidores do portal, o cartão "O que o Lucas vê no celular" mostra a campanha no ar (verde quando é a do visitante) e o botão "Ver no celular do Lucas". O botão recomeça o Lucas, mas guarda a campanha aprovada: sem recomeçar, a regra de um convite a cada 7 dias esconderia o convite novo.
  - **Celular para restaurante:** nas telas do convite e da página da Nonna Rosa, o cartão "De onde vem esta oferta" resume a campanha, diz quem aprovou (exemplo ou você, com a hora) e leva ao copiloto.
- Os botões "Início do case", "Lado do restaurante" e "Ver no celular do Lucas" ficaram com cara de botão (borda, texto escuro). No portal, "Início do case" subiu para o topo do menu.
- **Por quê** (pedido do Samuel): o avaliador precisa ver que a oferta do convite nasce da campanha que o restaurante aprova, e não de um texto fixo. É o ponto que liga a IA do copiloto ao produto do cliente.
