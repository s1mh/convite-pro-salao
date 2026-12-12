// Todos os números das regras de negócio (seção 6 do CLAUDE.md) ficam aqui.
// Mude um valor e todo o produto passa a usar o novo valor.

export const REGRAS = {
  // Fuso usado para saber o dia da semana e a hora de qualquer momento.
  fuso: "America/Sao_Paulo",

  // 6.1 Horário ocioso e pico (ocupação média de 0 a 1).
  ocupacao: {
    ociosoAbaixoDe: 0.4,
    picoAPartirDe: 0.75,
  },

  // 6.2 Quem pode receber o convite depois do pedido.
  convite: {
    pedidosMinimos: 2,
    janelaPedidosDias: 60,
    distanciaMaximaKm: 3,
    horizonteDias: 7, // precisa haver um horário da campanha nos próximos 7 dias
    intervaloEntreConvitesDias: 7, // no máximo um convite a cada 7 dias por cliente
    janelaQuedaDias: 30, // frequência em queda: últimos 30 dias contra os 30 anteriores
  },

  // 6.3 Desconto: a IA sugere um valor e o sistema arredonda para baixo, em reais inteiros.
  desconto: {
    arredondarParaReaisInteiros: true,
  },

  // 6.5 Check-in.
  checkin: {
    contasPorAparelhoPorDia: 3, // acima disso, o check-in é marcado como suspeito
    suspeitoBloqueiaDesconto: false, // decisão do Samuel: só marcar no painel
  },

  // 6.5 QR fixo impresso na mesa (decisão do Samuel: QR fixo, não muda a cada minuto).
  qr: {
    tamanhoToken: 16,
  },

  // 6.6 Grupo de controle.
  grupos: {
    percentualTeste: 0.8,
  },

  // 6.7 Consentimento (LGPD).
  consentimento: {
    versaoTexto: "v1-2026-12",
  },
} as const;
