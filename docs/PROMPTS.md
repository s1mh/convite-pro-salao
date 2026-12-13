# Prompts de IA do produto

Histórico de cada versão dos prompts: o que mudou e por qual motivo. Os arquivos dos prompts ficam em `prompts/`, com a versão no nome (por exemplo, `prompts/diagnostico.v1.md`).

| Função | Arquivo atual | Versão | Código |
| --- | --- | --- | --- |
| Diagnóstico e campanha sugerida | `prompts/diagnostico.v1.md` | v1 | `lib/ia/diagnostico.ts` |
| Materiais do salão | `prompts/materiais.v3.md` | v3 | `lib/ia/materiais.ts` |
| Mensagem personalizada do convite | `prompts/convite.v2.md` | v2 | `lib/ia/convite.ts` |
| Resumo semanal | `prompts/resumo.v2.md` | v2 | `lib/ia/resumo.ts` |

Como toda chamada funciona (`lib/ia/executar.ts`):

1. Monta a mensagem com o modelo do arquivo `.md` e os dados já calculados pelo código.
2. Lê o JSON da resposta e valida com zod.
3. Confere o conteúdo: números, dias e horários precisam bater com os dados (`lib/ia/conferir.ts`).
4. Se algo falhar, tenta uma vez de novo, mandando para a IA a lista do que estava errado.
5. Se falhar de novo, usa o texto padrão.
6. Grava tudo em `ai_logs`: tipo, versão do prompt, entrada, saída, se foi válida e se usou o padrão.

## Histórico

### Primeiro teste com a IA de verdade (12/12/2026)
Modelo `anthropic/claude-sonnet-5.5` pelo Vercel AI Gateway, com `effort: low`. As quatro funções passaram na validação de primeira. Cada chamada levou poucos segundos. O diagnóstico sugeriu segunda a quarta, das 18h às 22h, com R$ 15, e a conta da margem estava certa (R$ 68 − R$ 30 − R$ 15 = R$ 23, cerca de 34%).

### Diagnóstico v1 (12/12/2026)
O que mudou: primeira versão. O prompt de sistema é o da seção 7.1 do CLAUDE.md, sem mudanças.
Proteções no código: dias e horários precisam ser válidos; cada faixa citada precisa ser ociosa de verdade e com a ocupação real (diferença máxima de 5 pontos); nenhuma hora de pico; a explicação tem no máximo 3 frases e só cita números dos dados; o desconto passa por `ajustarSugestao` e a tela mostra o ajuste.
Como foi testado: testes de `conferir`; sem chave, o fluxo inteiro roda com o texto padrão e grava `usou_fallback` no log.

### Materiais v1 (12/12/2026)
O que mudou: primeira versão. Prompt de sistema da seção 7.2 do CLAUDE.md, sem mudanças.
Proteções no código: limites de tamanho (120, 3 frases, 280); qualquer valor, porcentagem, dia, horário ou promoção fora da campanha descarta o texto; hashtag descarta o texto.
Como foi testado: testes de `conferir` com textos inventados (R$ 20, "sexta", "2 por 1", "chope grátis") sendo bloqueados.

### Convite v1 (12/12/2026)
O que mudou: primeira versão. Prompt de sistema da seção 7.3 do CLAUDE.md, sem mudanças.
Proteções no código: título até 50 e texto até 160 caracteres; números, dias e horários conferidos; palavras de pressão descartam o texto. Gerado uma vez por cliente e campanha e reaproveitado.
Como foi testado: testes de `conferir`; na tela, o convite aparece com o texto padrão quando a IA está fora.

### Materiais v1, conferência nova (12/12/2026)
O que mudou: o prompt continua o mesmo; a conferência no código passou a recusar "hoje" e "amanhã" nos três textos.
Por quê: no primeiro teste com a IA de verdade, o roteiro do garçom começava com "Hoje você tem R$ 15 de desconto". O garçom usa o roteiro em qualquer dia, e numa sexta isso seria mentira.
Como foi testado: teste automático de `usaDiaRelativo`; gerando de novo, a IA escreveu "Às terças e quartas, das 18h às 20h".

### Convite v2 (12/12/2026)
O que mudou: a comida nunca é o sujeito da frase (nada de prato que "espera" ou "chama" o cliente); sem trocadilhos, gírias, duplo sentido ou tom de cantada; o prato aparece como "o que você sempre pede"; variar a forma de escrever.
Por quê: a v1 escreveu "Lucas, sua calabresa te espera no salão". Na primeira tentativa da v2 eu coloquei frases de exemplo, e a IA copiou o exemplo em todos os convites; troquei as frases prontas por uma descrição do tom.
Junto: limite de tokens do convite subiu de 800 para 2000 (uma nova tentativa voltou vazia, cortada antes do JSON); mensagens de tamanho em português ("o texto passou de 160 caracteres; encurte"); o log avisa quando a resposta é cortada.
Como foi testado: 8 convites com clientes e pratos diferentes, todos aprovados na primeira tentativa, sem duplo sentido e sem repetir o mesmo texto.

### Materiais v2 (12/12/2026)
O que mudou: tom simpático mas simples; sem trocadilhos (com o nome do restaurante, com "forno"), gírias ou frases de efeito; post fecha com uma frase simples ("Esperamos você no salão."); o garçom trata o cliente por "você"; a regra de não usar "hoje" e "amanhã" também foi para o prompt.
Por quê: a v1 fechou o post com "Chama a turma e vem pro forno!". Num teste intermediário, um roteiro usou "o senhor", que supõe o gênero do cliente.
Como foi testado: 6 conjuntos de materiais gerados, todos aprovados, sem trocadilho nem "o senhor".

### Materiais v3 (13/12/2026)
O que mudou: o "display de mesa" saiu do prompt e virou o "aviso do balcão" (lousa ou TV), com o mesmo limite de 120 caracteres. O roteiro do garçom pode terminar lembrando que ele passa a palavra do dia no check-in.
Por quê: o display impresso na mesa levava valor e horário da campanha. A cada campanha nova, o restaurante teria de imprimir e trocar tudo. Agora o impresso é fixo e escrito no código ("Faça check-in pelo app do iFood e veja o benefício de hoje."), como o kit do iFood pra Comer Fora, e a oferta do momento aparece no app. Campanhas antigas, salvas com a chave `display_mesa`, são lidas como aviso do balcão.
Como foi testado: materiais gerados de novo para a campanha no ar. O texto passou na conferência de números, sem texto padrão, e o roteiro citou a palavra do dia.

### Resumo semanal v1 (12/12/2026)
O que mudou: primeira versão. O CLAUDE.md não traz o texto deste prompt, então ele foi escrito seguindo a regra da seção 7.4: a IA não calcula nada.
Proteções no código: no máximo 4 frases; só pode citar números que recebeu (e os da campanha).
Como foi testado: testes de `conferirNumeros`; sem chave, o botão mostra o resumo padrão.

### Resumo semanal v2 (12/12/2026)
O que mudou: o prompt ganhou o período (últimas 4 semanas), uma frase explicando o grupo de controle, a ordem do que dizer primeiro (visitas a mais e delivery) e a regra de avisar quando os dados são simulados.
Por quê: na Etapa 6 o painel passou a comparar teste e controle. Com os números novos e sem essa explicação, a IA não saberia o que é "grupo de controle" nem que tudo ali é simulado.
Proteções no código: as mesmas da v1. A conferência de números aceita também o valor sem sinal ("caiu 3%" para -0,03) e os números do período (4 semanas, 28 e 30 dias).
Como foi testado: com os dados simulados da Forno da Vila, a IA citou as 2 visitas a mais, as taxas de 8% e 0%, a queda leve do delivery, o custo por visita e o check-in suspeito. Disse que os dados são simulados e que a amostra é pequena. Passou na primeira tentativa.

### Diagnóstico v2 (12/12/2026)
O que mudou: a campanha deixa de ter desconto em reais e passa a usar as ofertas reais do Comer Fora: 2 por 1 na primeira visita, bônus do horário tranquilo (cortesia ou selo em dobro) e cartela de selos. A IA escolhe itens pelo id. A tabela do cardápio já traz a margem de cada oferta, calculada pelo código, para a IA não fazer conta. Também recebe o prato mais pedido no delivery e quantos clientes seriam de primeira visita ou de volta.
Por quê: virada da v2 (só mecânicas reais do Comer Fora). Na v1 a IA sugeria um valor de desconto que o produto real não tem.
Proteções no código: horas conferidas contra a ocupação, ids contra o cardápio, números da explicação contra os dados, até 3 frases; depois a trava de margem troca o que não couber.
Como foi testado: duas análises com a IA de verdade, as duas aprovadas na primeira tentativa (terça e quarta à noite, 2 por 1 na lasanha, soda italiana de cortesia, tiramisù ou panna cotta de prêmio). Com a IA fora do ar, a sugestão do código aparece e os bastidores dizem o motivo.

### Materiais v4 (12/12/2026)
O que mudou: os textos passam a ser roteiro do garçom, recado do restaurante (até 140 caracteres, assinado pela Dona Márcia, aparece no cartão do benefício) e mensagem de CRM (até 160, para quem veio uma vez e não voltou). Saíram o aviso do balcão e o post. Preço e porcentagem nunca são escritos pela IA.
Por quê: seção 7.2 da v2. Durante o teste, a IA escreveu no CRM "Sua cartela tem 1 selo", que seria falso para quase todos que recebem a mesma mensagem. O prompt ganhou a regra "não diga quantos selos a pessoa já tem".
Proteções no código: conferência de dias, horários, itens, benefícios e "hoje/amanhã"; o recado precisa vir assinado; o roteiro tem até 3 frases.
Como foi testado: duas campanhas aprovadas, materiais escritos pela IA e aprovados (num deles a primeira resposta veio com JSON quebrado e a nova tentativa passou). Com a IA fora do ar, valem os textos padrão.

### Convite v3 (12/12/2026)
O que mudou: a oferta é o 2 por 1 (primeira visita) ou "faltam N selos" (volta), mais o bônus do horário tranquilo. Título até 40 caracteres e texto até 120, no tamanho do cartão do app. Sem preço, sem "vimos que você pede", sem o nome do cliente no título.
Por quê: seção 7.3 da v2. A comparação com o delivery (6.4) é mostrada pelo código na página do restaurante.
Proteções no código: conferência de dias, horários, itens e benefícios (o convite de volta não pode falar de 2 por 1), sem pressão. Cache por cliente, campanha e tipo de convite.
Como foi testado: pedido do Lucas com a campanha aprovada pelo testador. O convite saiu com "Conheça o salão da Nonna Rosa" e a soda italiana da campanha nova, na primeira tentativa.

Modelo de registro:

```
### <função> v<N> (<data>)
O que mudou:
Por quê:
Como foi testado:
```

## Resumo semanal v3 (12/12/2026)

Arquivo: `prompts/resumo.v3.md`.

- **O que mudou:** a campanha é descrita com as ofertas reais (prato do 2 por 1, bônus do horário tranquilo, cartela e prêmio). O prompt diz que a sugestão só pode mexer em dias e horários, prato do 2 por 1, bônus, cartela ou limite diário, e proíbe sugerir desconto.
- **Conferência no código:** além dos números (só os recebidos) e do máximo de 4 frases, o texto é descartado se falar em "desconto".
- **Por quê:** a v2 foi escrita para a campanha de desconto em reais da v1. Testada com a simulação de 4 semanas: a IA citou só números do painel, disse que os dados eram simulados e sugeriu concentrar os convites nos horários mais vazios.

## Resumo semanal v4 (12/12/2026)

Arquivo: `prompts/resumo.v4.md`.

- **O que mudou:** o resumo deixou de ser só texto. A IA devolve o resumo (até 3 frases), **um ajuste** escolhido de uma lista fechada (cartela de selos, limite de convites, limite de benefícios, trocar o bônus, incluir ou tirar um dia, ou nenhum), o motivo (1 frase ligada a um número do painel) e uma **estimativa** do efeito numa métrica (por exemplo, segunda visita de 21% para cerca de 24%).
- **Conferência no código (`lib/regras/ajuste.ts`):** o ajuste é aplicado numa cópia da campanha e passa pelas mesmas regras do copiloto (trava de margem, horário tranquilo, itens do cardápio). O tamanho do ajuste é limitado (no máximo 2 selos a mais ou a menos, limites entre a metade e o dobro, um dia por vez). A estimativa precisa ser plausível (taxas mudam no máximo 15 pontos, custo no máximo 50%, visitas a mais no máximo 10). O valor de partida ("de") vem do código, não da IA. Os números do texto seguem conferidos, e "desconto" continua proibido.
- **Por quê:** o Samuel quis o resumo no topo de Resultados, com a IA já propondo o próximo passo, para a Dona Márcia só aceitar ou ajustar. A IA estimar o efeito deixa a sugestão concreta; como os dados são fictícios, a estimativa aparece com a etiqueta "estimativa da IA".
- **Como foi testado:** com a simulação de 4 semanas, a IA sugeriu "Limite de convites por dia de 12 para 18" numa rodada e "Cartela de 5 para 3 selos" (segunda visita de 21% para ~24%) em outra. Os dois passaram pelas regras. "Aceitar" criou a campanha nova do testador; "Ajustar no copiloto" abriu o copiloto já preenchido. Ajuste: o prompt ganhou a linha "não diminua um resultado bom com 'só'", depois de a IA escrever "com só 12 visitas a mais".
