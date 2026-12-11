// Dados fictícios e estáticos, só para o moodboard (Etapa 1).
// Nas próximas etapas estes números vêm do banco e das regras em lib/regras/.

export const restaurante = {
  nome: "Pizzaria Forno da Vila",
  categoria: "Pizzaria",
  preco: "$$",
  dona: "Márcia",
  endereco: "Rua das Laranjeiras, 120 · Centro, Osasco",
  lugares: 40,
  ticketMedio: 68,
  custoMedio: 30,
  margemMinima: 0.3,
  descontoMaximo: 20,
  clientesProximos: 86,
};

export const cliente = {
  nome: "Lucas",
  distanciaKm: 1.2,
  pedidos60dias: 8,
  pratoFavorito: "pizza de calabresa",
};

export const pedido = {
  itens: [
    { qtd: 1, nome: "Pizza grande de calabresa" },
    { qtd: 1, nome: "Borda de catupiry" },
  ],
  subtotal: 46.8,
  taxaEntrega: 14.99,
  taxaServico: 0.99,
  cupom: 10,
  previsao: "20:41 - 20:51",
};

export const convite = {
  desconto: 15,
  dias: ["terça", "quarta"],
  diasCurtos: ["Ter", "Qua"],
  horaInicio: 18,
  horaFim: 20,
  validadeDias: 21,
  validoAte: "01/01",
  limiteDiario: 10,
};

export const totalDelivery = pedido.subtotal + pedido.taxaEntrega + pedido.taxaServico - pedido.cupom; // 52,78
export const totalSalao = pedido.subtotal - convite.desconto; // 31,80
export const economia = totalDelivery - totalSalao; // 20,98

export const margemDepois =
  (restaurante.ticketMedio - convite.desconto - restaurante.custoMedio) / restaurante.ticketMedio;

// Valor com centavos sempre (recibos e resumos de valores).
export function centavos(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Valor curto para texto corrido: "R$ 15" em vez de "R$ 15,00".
export function reais(valor: number) {
  const inteiro = Math.abs(valor - Math.round(valor)) < 0.005;
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: inteiro ? 0 : 2,
    maximumFractionDigits: inteiro ? 0 : 2,
  });
}

export const diasSemana = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
export const horas = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];

// Ocupação média (0 a 1) por dia e hora, com picos no almoço e no fim de semana
// e vales em segunda, terça e quarta à noite.
export function ocupacao(dia: number, hora: number): number {
  const almoco = hora >= 12 && hora <= 14 ? 0.55 : 0;
  const jantar = hora >= 19 && hora <= 22 ? 0.45 : hora === 18 ? 0.25 : 0;
  const fimDeSemana = dia >= 4 ? 0.3 : 0;
  const vale = (dia === 1 || dia === 2) && hora >= 18 && hora <= 20 ? -0.35 : dia === 0 && hora >= 19 ? -0.2 : 0;
  const base = 0.18 + almoco + jantar + fimDeSemana + vale + ((dia * 7 + hora) % 5) * 0.02;
  return Math.max(0.08, Math.min(0.97, base));
}

export const faixasOciosas = [
  { dia: "Terça", inicio: 18, fim: 20, ocupacao: 0.24 },
  { dia: "Quarta", inicio: 18, fim: 20, ocupacao: 0.27 },
  { dia: "Segunda", inicio: 19, fim: 21, ocupacao: 0.36 },
];

export const explicacaoIa =
  "Terça e quarta, das 18h às 20h, seu salão fica com menos de um terço das mesas ocupadas. Tem 86 clientes de delivery morando a até 3 km. Um desconto de R$ 15 nesses horários cabe na sua margem e não mexe nos dias cheios.";

export type Regra = { texto: string; ok: boolean; detalhe: string };

export const regrasOk: Regra[] = [
  { texto: "Só em horário ocioso", ok: true, detalhe: "ocupação abaixo de 40% nas faixas escolhidas" },
  { texto: "Nenhuma faixa de pico", ok: true, detalhe: "nenhuma faixa com 75% ou mais" },
  { texto: "Desconto dentro do teto", ok: true, detalhe: "R$ 15 de no máximo R$ 20 por visita" },
  { texto: "Margem mínima", ok: true, detalhe: "34% depois do desconto (mínimo 30%)" },
  { texto: "Limite diário", ok: true, detalhe: "até 10 convites por dia" },
];
