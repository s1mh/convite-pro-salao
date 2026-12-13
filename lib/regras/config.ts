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
    diasSemVirParaVolta: 21, // convite de volta: sem check-in neste restaurante há pelo menos 21 dias
    validadeBeneficioDias: 30, // benefício salvo vale 30 dias (decisão do Samuel, igual à janela da métrica)
  },

  // 6.3 Cartela de selos.
  cartela: {
    selosPadrao: 5,
    selosMinimo: 3,
    selosMaximo: 10,
    validadeMeses: 3, // como no app real
  },

  // 6.5 Check-in.
  checkin: {
    contasPorAparelhoPorDia: 3, // acima disso, o check-in é marcado como suspeito
    suspeitoBloqueiaBeneficio: false, // decisão do Samuel: só marcar no painel
    raioGpsMetrosPadrao: 300, // check-in pelo botão do app: mais longe que isso, "Chegue até lá"
    tentativasPalavraPorDia: 5, // palavra do dia: depois disso, "Peça ajuda ao atendente"
    // A palavra do dia é opcional por restaurante (coluna usa_palavra_do_dia). A Nonna Rosa usa.
  },

  // 6.5 QR fixo impresso na mesa (decisão do Samuel: QR fixo, não muda a cada minuto).
  qr: {
    tamanhoToken: 16,
  },

  // 6.6 Grupo de controle.
  grupos: {
    percentualTeste: 0.8,
  },

  // Seção 10: painel de resultados.
  resultados: {
    janelaVisitaDias: 30, // visita conta se o check-in acontece até 30 dias depois do convite
    alertaDeliveryAbaixoDe: -0.05, // delivery do teste mais de 5% abaixo do controle: alerta
    amostraMinimaControle: 30, // com menos clientes no controle, o painel avisa que é cedo para concluir e não dispara o alerta
    semanaAtivaDias: 7, // restaurante ativo: campanha aprovada e 1 check-in nos últimos 7 dias
  },

  // Ajuste sugerido pela IA no resumo da semana: limites do que ela pode propor.
  ajuste: {
    passoMaxSelos: 2, // a cartela muda no máximo 2 selos de uma vez
    fatorMaxLimite: 2, // limites de convites e de benefícios: no máximo o dobro ou a metade
    variacaoMaxTaxa: 0.15, // a estimativa de uma taxa muda no máximo 15 pontos percentuais
    variacaoMaxCusto: 0.5, // a estimativa de custo muda no máximo 50%
    variacaoMaxVisitas: 10, // a estimativa de visitas a mais muda no máximo 10
  },

  // 8.3 Simulador "Simular 4 semanas" (decisões do Samuel: taxas conservadoras, todos os restaurantes com salão).
  simulador: {
    semanas: 4,
    semente: 2027, // mesmo sorteio a cada simulação, para a demo ser previsível
    taxaAceite: 0.3, // quem recebe o convite e salva
    taxaVisita: 0.4, // quem salvou e visita o salão em até 30 dias
    taxaEspontanea: 0.03, // visita sem convite em 30 dias, nos dois grupos
    taxaSegundaVisita: 0.25, // quem visitou e volta
    // Efeito do convite no delivery de quem recebeu: -0.01 = 1% dos pedidos a menos.
    // Mude para -0.08 e simule de novo para ver o alerta do guarda-corpo.
    efeitoDelivery: -0.01,
  },

  // 6.7 Consentimento (LGPD).
  consentimento: {
    versaoTexto: "v2-2026-12",
  },

  // Etapa 7: limite de chamadas no link público (por visitante, por IP e no total).
  // Passou do limite: a IA usa o texto padrão; os botões da demo mostram um aviso.
  limites: {
    ia: { janelaSegundos: 60, porVisitante: 8, porIp: 20, total: 60 },
    pedido: { janelaSegundos: 60, porVisitante: 6, porIp: 20, total: 120 },
    simular: { janelaSegundos: 3600, porVisitante: 4, porIp: 8, total: 30 },
    resetar: { janelaSegundos: 3600, porVisitante: 2, porIp: 4, total: 10 },
    checkin: { janelaSegundos: 600, porVisitante: 8, porIp: 30, total: 600 }, // também limita chutes da palavra do dia
    recomecar: { janelaSegundos: 3600, porVisitante: 10, porIp: 30, total: 300 },
    aprovar: { janelaSegundos: 600, porVisitante: 10, porIp: 30, total: 300 }, // aprovar campanha no copiloto
  },
} as const;
