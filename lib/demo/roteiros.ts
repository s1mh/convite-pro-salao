// Roteiro guiado de cada cenário: "Faça" (a ação) e "Repare" (o ponto do case).
// O passo sai da etapa da tela aberta, então o guia avança sozinho quando a pessoa age no celular.
import type { Etapa, IdCenario } from "./cenarios";

export type Passo = { etapas: Etapa[]; faca: string; repare: string };

const pedido = (quem: string): Passo => ({
  etapas: ["pedido"],
  faca: "Toque no prato e siga em “Continuar” até “Fazer pedido”. Tudo já vem escolhido.",
  repare: `É o pedido de sempre ${quem}. Nada de convite antes do pedido: a venda do delivery vem primeiro.`,
});

export const ROTEIROS: Record<IdCenario, Passo[]> = {
  lucas: [
    { etapas: ["inicio"], faca: "Toque na Cantina Nonna Rosa, em “Últimas lojas”.", repare: "Lucas pede a lasanha quase toda semana, mora a 1,2 km e nunca foi ao salão." },
    pedido("do Lucas"),
    { etapas: ["acompanhamento"], faca: "Role a tela e toque no cartão “Pra comer fora”.", repare: "O convite só apareceu depois do pedido confirmado, como mais um cartão da tela de acompanhamento. É para outro dia." },
    { etapas: ["comer_fora"], faca: "Toque em “Salvar benefício”.", repare: "As ofertas são as do Comer Fora real: 2 por 1, cortesia e cartela. A comparação mostra o que ele leva, sem falar mal do delivery." },
    { etapas: ["comer_fora_salvo"], faca: "Aqui nos atalhos, toque em “Ir ao salão no horário tranquilo”.", repare: "O benefício ficou na carteira por 30 dias. O relógio da demo vai pular para terça à noite, quando o salão tem mesa sobrando." },
    { etapas: ["checkin"], faca: "Toque em “Fazer check-in”, digite a palavra do dia (está nos bastidores) e marque só o primeiro consentimento.", repare: "Ele entrou pelo QR da mesa, que já prova a presença. A cartela aparece antes de tudo: aquisição e fidelidade andam juntas." },
    { etapas: ["sucesso"], faca: "Toque em “Ver benefício”.", repare: "O primeiro selo é o logo da cantina, e a cartela vale por 3 meses." },
    { etapas: ["beneficio"], faca: "Imagine o atendente olhando a tela. Depois, toque em “Ver minha cartela no perfil”.", repare: "Como no app real: sem código e sem CPF. O atendente confere “Check-in realizado”, a data e a hora." },
    { etapas: ["perfil"], faca: "Pronto! Abra a página da cantina nos atalhos, ou escolha outro cenário.", repare: "Na página da cantina, o 2 por 1 agora aparece como “Utilizou em”. Ele vale uma vez por cliente." },
  ],
  carla: [
    { etapas: ["inicio"], faca: "Toque na Cantina Nonna Rosa, em “Últimas lojas”.", repare: "Carla já foi duas vezes ao salão, tem 2 de 5 selos e não volta há 25 dias." },
    pedido("da Carla"),
    { etapas: ["acompanhamento"], faca: "Role a tela e toque no cartão “Pra comer fora”.", repare: "Convite de volta: lembra a cartela (“faltam 3 selos”) e não oferece 2 por 1, que ela já usou na primeira visita." },
    { etapas: ["comer_fora"], faca: "Toque em “Salvar benefício”.", repare: "O 2 por 1 aparece como “Utilizou em”. O que puxa a volta é a cartela e o bônus do horário tranquilo." },
    { etapas: ["comer_fora_salvo"], faca: "Nos atalhos, toque em “Ir ao salão no horário tranquilo”.", repare: "O convite de volta também vale só nos horários tranquilos." },
    { etapas: ["checkin"], faca: "Toque em “Fazer check-in”, digite a palavra do dia e marque o primeiro consentimento.", repare: "A cartela já mostra os 2 selos que ela tem." },
    { etapas: ["sucesso"], faca: "Toque em “Ver benefício”.", repare: "Terceiro selo: faltam 2 para a pizza de burrata." },
    { etapas: ["beneficio", "perfil"], faca: "Pronto! Escolha outro cenário nos bastidores.", repare: "Os dois tipos de convite (6.2) saem da mesma regra: o que muda é o histórico no salão, não no delivery." },
  ],
  rafael: [
    { etapas: ["checkin"], faca: "Rafael já está sentado à mesa e escaneou o QR do display. Toque em “Fazer check-in”, digite a palavra do dia e marque o primeiro consentimento.", repare: "É sábado no almoço e ele chegou sem convite. O QR fixo do display já prova que ele está no salão." },
    { etapas: ["sucesso"], faca: "Veja o selo e o convite guardado. Depois, toque em “Ver minha cartela”.", repare: "Ele não gastou o 2 por 1: já tinha decidido vir. Em troca, ganhou o selo e um convite de volta para um horário tranquilo." },
    { etapas: ["beneficio", "perfil"], faca: "Pronto! Escolha outro cenário nos bastidores.", repare: "Quem chega sozinho vira cliente de volta, no horário em que a cozinha tem folga." },
  ],
  bia: [
    { etapas: ["inicio"], faca: "Toque na Cantina Nonna Rosa, em “Últimas lojas”.", repare: "Bia pede todo sábado e mora perto, igual ao Lucas. Mas o sorteio a colocou no grupo de controle." },
    pedido("da Bia"),
    { etapas: ["acompanhamento", "comer_fora", "comer_fora_salvo", "checkin", "sucesso", "beneficio", "perfil"], faca: "Role a tela: não há cartão “Pra comer fora”. Veja nos bastidores a regra que barrou.", repare: "O controle nunca recebe o convite, mas continua sendo medido. É assim que o painel prova que o convite gera visitas a mais." },
  ],
  pico: [
    { etapas: ["inicio"], faca: "O relógio está na sexta às 20h, horário de pico. Toque na Cantina Nonna Rosa.", repare: "Mesmo Lucas do cenário 1, outra hora." },
    pedido("do Lucas"),
    { etapas: ["acompanhamento"], faca: "Toque no cartão “Pra comer fora”.", repare: "O convite aponta para terça: na sexta à noite o salão já está cheio." },
    { etapas: ["comer_fora"], faca: "Toque em “Salvar benefício”.", repare: "O bônus vale só nos horários tranquilos." },
    { etapas: ["comer_fora_salvo"], faca: "Nos atalhos, toque em “Escanear o QR do salão”, sem mudar o relógio.", repare: "Ele resolveu ir agora, na sexta 20h." },
    { etapas: ["checkin"], faca: "Faça o check-in com a palavra do dia.", repare: "Veja em “Benefícios desta visita”: sem cortesia no pico." },
    { etapas: ["sucesso", "beneficio", "perfil"], faca: "Pronto! Escolha outro cenário nos bastidores.", repare: "Selo sim, cortesia não, e o 2 por 1 fica guardado para terça. Assim o convite não lota a cozinha no pico (78% dividem a cozinha com o delivery, segundo a Abrasel)." },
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
    faca: "Olhe o mapa de calor e depois toque em “Copiloto”, no menu.",
    repare: "Terça e quarta à noite o salão fica abaixo de 40%, enquanto sexta e sábado lotam. É aí que o convite deve mandar gente.",
  },
  {
    caminho: "/restaurante/copiloto",
    faca: "Toque em “Analisar meu salão”. Troque o bônus ou o prato do 2 por 1, se quiser, e toque em “Aprovar campanha”.",
    repare: "A IA sugere, mas quem decide é o código: cada regra aparece verde ou vermelha, e a trava de margem bloqueia o que não cabe.",
  },
  {
    caminho: "/restaurante/materiais",
    faca: "Leia o roteiro do garçom, o recado e a mensagem do CRM. Depois, toque em “Resultados”.",
    repare: "A IA escreveu os textos, e o código descartaria qualquer preço, dia ou item que não estivesse na campanha. O display com QR é um só e não muda.",
  },
  {
    caminho: "/restaurante/resultados",
    faca: "Aqui nos bastidores, toque em “Simular 4 semanas”. Depois, toque em “Resumir minha semana”.",
    repare: "Os dois números do topo provam o case: visitas a mais contra o grupo de controle e o delivery que não caiu.",
  },
];
