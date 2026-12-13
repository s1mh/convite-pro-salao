// Roteiro guiado de cada cenário: "Faça" (a ação) e "Repare" (o ponto do case).
// O passo sai da etapa da tela aberta, então o guia avança sozinho quando a pessoa age no celular.
import type { Etapa, IdCenario } from "./cenarios";

export type Passo = { etapas: Etapa[]; faca: string; repare: string };

const pedido = (quem: string): Passo => ({
  etapas: ["pedido"],
  faca: "Toque no prato e siga em “Continuar” até “Fazer pedido”. Tudo já vem escolhido.",
  repare: `É o pedido de delivery de sempre ${quem}, sem nada novo. O convite nunca aparece antes do pedido: a venda do delivery vem primeiro.`,
});

export const ROTEIROS: Record<IdCenario, Passo[]> = {
  lucas: [
    {
      etapas: ["inicio"],
      faca: "Toque na Cantina Nonna Rosa, em “Últimas lojas”.",
      repare:
        "Este é o Lucas. Ele pede a lasanha da Nonna Rosa quase toda semana e mora a 1,2 km, mas nunca foi ao salão e nem sabe que o Comer Fora existe. É para ele que o produto existe: o iFood tem 65 milhões de usuários, e só 2,5 milhões usam o Comer Fora (segundo o briefing).",
    },
    pedido("do Lucas"),
    {
      etapas: ["acompanhamento"],
      faca: "Role a tela e toque no cartão “Pra comer fora”.",
      repare:
        "O convite só aparece agora, com o pedido já confirmado, na tela que a pessoa fica olhando enquanto espera a comida. Ele é para outro dia, então não tira a venda de hoje. Aqui nos bastidores, veja cada condição que o Lucas cumpriu para receber o convite.",
    },
    {
      etapas: ["comer_fora"],
      faca: "Toque em “Salvar benefício”.",
      repare:
        "Não inventamos desconto: são as ofertas que o Comer Fora já tem (2 por 1 na primeira visita, cortesia e cartela de selos). A cortesia só vale terça e quarta à noite, quando o salão tem mesa sobrando. A comparação mostra o que ele leva: hoje, 1 lasanha; no salão, 2 pelo preço de 1.",
    },
    {
      etapas: ["comer_fora_salvo"],
      faca: "Aqui nos bastidores, em “Atalhos da demo”, toque em “Ir ao salão no horário tranquilo”.",
      repare: "O benefício ficou guardado no app. O atalho adianta o relógio para terça à noite e coloca o Lucas sentado no salão, escaneando o QR que fica na mesa.",
    },
    {
      etapas: ["checkin"],
      faca: "Toque em “Fazer check-in”. Digite a palavra do dia (ela está nos atalhos, aqui ao lado) e marque só o primeiro consentimento.",
      repare:
        "Três cuidados contra fraude: o QR da mesa prova que ele está no salão, a palavra do dia é falada pelo garçom e a data e a hora ficam na tela. O segundo consentimento, para receber ofertas, é opcional: o benefício vale sem ele.",
    },
    {
      etapas: ["sucesso"],
      faca: "Toque em “Ver benefício”.",
      repare: "Ele ganhou o primeiro de 5 selos. No quinto, ganha a pizza de burrata, que só existe no salão. Assim a primeira visita já puxa a segunda.",
    },
    {
      etapas: ["beneficio"],
      faca: "Imagine o garçom olhando esta tela. Depois, toque em “Ver minha cartela no perfil”.",
      repare: "É igual ao app real: sem código e sem CPF. O garçom confere “Check-in realizado”, a data e a hora, e aplica o 2 por 1 na conta.",
    },
    {
      etapas: ["perfil"],
      faca: "Fim do caminho do cliente. Agora toque em “Lado do restaurante”, no topo dos bastidores.",
      repare:
        "Uma visita é só uma história. Para provar que o convite funciona, o lado do restaurante compara quem recebeu o convite com clientes parecidos que, por sorteio, não receberam.",
    },
  ],
  carla: [
    { etapas: ["inicio"], faca: "Toque na Cantina Nonna Rosa, em “Últimas lojas”.", repare: "A Carla já foi duas vezes ao salão, tem 2 de 5 selos e não aparece há 25 dias." },
    pedido("da Carla"),
    {
      etapas: ["acompanhamento"],
      faca: "Role a tela e toque no cartão “Pra comer fora”.",
      repare: "Este é o convite de volta: lembra a cartela (“faltam 3 selos”) e não oferece o 2 por 1, que ela já usou na primeira visita.",
    },
    { etapas: ["comer_fora"], faca: "Toque em “Salvar benefício”.", repare: "O 2 por 1 aparece como “Utilizou em”. O que puxa a volta é a cartela e a cortesia do horário tranquilo." },
    { etapas: ["comer_fora_salvo"], faca: "Nos atalhos, toque em “Ir ao salão no horário tranquilo”.", repare: "O convite de volta também só vale nos horários em que o salão tem mesa sobrando." },
    { etapas: ["checkin"], faca: "Toque em “Fazer check-in”, digite a palavra do dia e marque o primeiro consentimento.", repare: "A cartela já mostra os 2 selos que ela tinha." },
    { etapas: ["sucesso"], faca: "Toque em “Ver benefício”.", repare: "Terceiro selo: faltam 2 para a pizza de burrata." },
    {
      etapas: ["beneficio", "perfil"],
      faca: "Pronto! Escolha outro cenário aqui nos bastidores.",
      repare: "Lucas e Carla recebem convites diferentes pela mesma regra. O que muda é o histórico no salão: quem nunca foi ganha o 2 por 1; quem já foi ganha o lembrete da cartela.",
    },
  ],
  rafael: [
    {
      etapas: ["checkin"],
      faca: "O Rafael já está sentado e escaneou o QR da mesa. Toque em “Fazer check-in”, digite a palavra do dia e marque o primeiro consentimento.",
      repare: "É sábado no almoço e ele veio por conta própria, sem convite. O QR da mesa já prova que ele está no salão.",
    },
    {
      etapas: ["sucesso"],
      faca: "Veja o selo e o convite guardado. Depois, toque em “Ver minha cartela”.",
      repare: "Ele não usa o 2 por 1, porque já tinha decidido vir: dar desconto a ele seria gastar à toa. Em troca, ganha o selo e um convite para voltar num horário tranquilo.",
    },
    { etapas: ["beneficio", "perfil"], faca: "Pronto! Escolha outro cenário aqui nos bastidores.", repare: "Quem chega sozinho vira cliente de volta, no horário em que a cozinha tem folga." },
  ],
  bia: [
    {
      etapas: ["inicio"],
      faca: "Toque na Cantina Nonna Rosa, em “Últimas lojas”.",
      repare: "A Bia é igual ao Lucas: pede toda semana e mora perto. A diferença é que um sorteio a colocou no grupo de controle, os 2 em cada 10 clientes que não recebem o convite.",
    },
    pedido("da Bia"),
    {
      etapas: ["acompanhamento", "comer_fora", "comer_fora_salvo", "checkin", "sucesso", "beneficio", "perfil"],
      faca: "Role a tela: não há cartão “Pra comer fora”. Aqui nos bastidores, veja a condição que barrou.",
      repare:
        "A Bia mostra o que acontece sem o produto. Ela ainda pode descobrir o salão sozinha. Se os clientes como ela fossem ao salão tanto quanto os convidados, o convite não teria feito diferença. Essa comparação é o número que prova o case, na tela de Resultados do restaurante.",
    },
  ],
  pico: [
    { etapas: ["inicio"], faca: "O relógio está na sexta às 20h, horário de pico. Toque na Cantina Nonna Rosa.", repare: "É o mesmo Lucas do cenário 1, num horário em que o salão já está cheio." },
    pedido("do Lucas"),
    { etapas: ["acompanhamento"], faca: "Toque no cartão “Pra comer fora”.", repare: "O convite aponta para terça, não para hoje: na sexta à noite o salão já está cheio." },
    { etapas: ["comer_fora"], faca: "Toque em “Salvar benefício”.", repare: "A cortesia vale só nos horários tranquilos." },
    { etapas: ["comer_fora_salvo"], faca: "Nos atalhos, toque em “Escanear o QR do salão”, sem mudar o relógio.", repare: "Ele resolveu ir agora mesmo, na sexta às 20h." },
    { etapas: ["checkin"], faca: "Faça o check-in com a palavra do dia.", repare: "Veja em “Benefícios desta visita”: no pico, não tem cortesia." },
    {
      etapas: ["sucesso", "beneficio", "perfil"],
      faca: "Pronto! Escolha outro cenário aqui nos bastidores.",
      repare:
        "Ganhou o selo, mas não a cortesia, e o 2 por 1 fica guardado para terça. Assim o convite não lota a cozinha no pico: 78% dos restaurantes usam a mesma cozinha para salão e delivery (Abrasel).",
    },
  ],
};

export function passoDoRoteiro(cenario: IdCenario, etapa: Etapa) {
  const passos = ROTEIROS[cenario];
  const i = passos.findIndex((p) => p.etapas.includes(etapa));
  return { indice: i, total: passos.length, passo: i >= 0 ? passos[i] : null };
}

// Trilha "Lado do restaurante em 2 minutos": um passo por tela do portal.
export const ROTEIRO_RESTAURANTE: { caminho: string; faca: string; repare: string }[] = [
  {
    caminho: "/restaurante",
    faca: "Olhe o mapa de calor. Depois, toque em “Copiloto”, no menu.",
    repare:
      "Esta é a Dona Márcia, dona da Nonna Rosa. Na sexta e no sábado o salão lota; na terça e na quarta à noite, fica com menos de 40% das mesas ocupadas. O convite manda gente para os horários vazios, nunca para o pico, porque a cozinha é a mesma do delivery.",
  },
  {
    caminho: "/restaurante/copiloto",
    faca: "Toque em “Analisar meu salão”. Se quiser, troque o prato do 2 por 1 ou a cortesia. Depois, toque em “Aprovar campanha”.",
    repare:
      "A IA analisa o salão e sugere a campanha, mas quem decide é o código: cada regra aparece em verde ou vermelho, e a trava de margem bloqueia uma oferta que daria prejuízo. Nada vai ao ar sem a aprovação da Dona Márcia.",
  },
  {
    caminho: "/restaurante/materiais",
    faca: "Leia os textos que a IA escreveu. Repare no cartão verde aqui nos bastidores: sua campanha já está no celular do Lucas. Depois, toque em “Resultados”.",
    repare:
      "A IA escreve o que o garçom fala, o recado que aparece no app e a mensagem para quem não voltou. Se ela citar um preço, dia ou prato que não está na campanha, o código descarta o texto e usa um texto padrão.",
  },
  {
    caminho: "/restaurante/resultados",
    faca: "Se o painel estiver vazio, toque aqui em “Simular 4 semanas”. Leia o resumo da IA no topo. Para fechar, toque em “Ver no celular do Lucas”, aqui nos bastidores, e faça o pedido: o convite sai com a campanha que você aprovou.",
    repare:
      "Visitas a mais é o número que prova o case: quem recebeu o convite contra clientes parecidos que, por sorteio, não receberam. Com isso, a IA sugere um ajuste e estima o efeito, a trava de margem confere e a Dona Márcia decide.",
  },
];
