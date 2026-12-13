// 6.2 Quem pode receber o convite depois do pedido, de que tipo, e quem vem primeiro.
import { REGRAS } from "./config";
import { NOMES_DIAS, proximaJanela } from "./horario";
import type { Campanha, TipoConvite, Verificacao } from "./tipos";

const DIA_MS = 24 * 60 * 60 * 1000;

// O que o cliente já fez NO SALÃO deste restaurante (não no delivery).
export type HistoricoSalao = {
  ultimoCheckinEm: string | null; // nulo: nunca fez check-in aqui
  cartelaAberta: { selos: number; necessarios: number; valida_ate: string } | null;
};

export type EntradaElegibilidade = {
  agora: Date;
  grupo: "teste" | "controle";
  statusPedidoAtual: "confirmado" | "entregue" | "cancelado";
  // Datas dos pedidos de delivery do cliente NESTE restaurante (pode incluir o pedido atual).
  datasPedidos: string[];
  distanciaKm: number;
  campanha: Campanha | null; // campanha ativa do restaurante, se houver
  participaComerFora: boolean;
  historico: HistoricoSalao;
  ultimoConviteEm: string | null; // último convite que o cliente recebeu, de qualquer restaurante
  convitesHojeDoRestaurante: number; // convites já mostrados hoje nesta campanha
};

function pedidosEntre(datas: string[], agora: Date, deDiasAtras: number, ateDiasAtras: number) {
  return datas.filter((d) => {
    const dias = (agora.getTime() - new Date(d).getTime()) / DIA_MS;
    return dias >= ateDiasAtras && dias < deDiasAtras;
  }).length;
}

// Frequência em queda: pediu menos nos últimos 30 dias do que nos 30 anteriores.
export function frequenciaEmQueda(datasPedidos: string[], agora: Date) {
  const j = REGRAS.convite.janelaQuedaDias;
  const recentes = pedidosEntre(datasPedidos, agora, j, 0);
  const anteriores = pedidosEntre(datasPedidos, agora, 2 * j, j);
  return { emQueda: recentes < anteriores, recentes, anteriores };
}

// Tipo de convite pelo histórico no salão (tabela da 6.2).
// Primeira visita: nunca fez check-in aqui.
// Volta: já fez, a cartela não está completa e não vem há pelo menos 21 dias.
export function tipoDeConvite(h: HistoricoSalao, agora: Date) {
  if (!h.ultimoCheckinEm) {
    return { tipo: "primeira_visita" as TipoConvite, ok: true, detalhe: "Nunca fez check-in neste restaurante: convite de primeira visita", faltamSelos: null };
  }
  const dias = Math.floor((agora.getTime() - new Date(h.ultimoCheckinEm).getTime()) / DIA_MS);
  const minimo = REGRAS.convite.diasSemVirParaVolta;
  const c = h.cartelaAberta && new Date(h.cartelaAberta.valida_ate) > agora ? h.cartelaAberta : null;
  if (!c || c.selos >= c.necessarios) {
    return { tipo: "volta" as TipoConvite, ok: false, detalhe: "Sem cartela aberta e incompleta: não recebe convite de volta", faltamSelos: null };
  }
  const faltamSelos = c.necessarios - c.selos;
  if (dias < minimo) {
    return { tipo: "volta" as TipoConvite, ok: false, detalhe: `Veio há ${dias} dia(s); o convite de volta é para quem não vem há ${minimo} dias`, faltamSelos };
  }
  return { tipo: "volta" as TipoConvite, ok: true, detalhe: `Convite de volta: ${c.selos} de ${c.necessarios} selos, não vem há ${dias} dias`, faltamSelos };
}

// As 8 condições da regra 6.2, mais o tipo de convite. Todas precisam ser verdadeiras.
export function verificarElegibilidade(e: EntradaElegibilidade) {
  const c = REGRAS.convite;
  const pedidos60 = pedidosEntre(e.datasPedidos, e.agora, c.janelaPedidosDias, 0);
  const vigente = e.participaComerFora && !!e.campanha && e.campanha.status === "ativa" && !!e.campanha.aprovada_em;
  const janela = vigente ? proximaJanela(e.agora, e.campanha!, c.horizonteDias) : null;
  const diasDesdeUltimo = e.ultimoConviteEm ? (e.agora.getTime() - new Date(e.ultimoConviteEm).getTime()) / DIA_MS : Infinity;
  const tipo = tipoDeConvite(e.historico, e.agora);

  const verificacoes: Verificacao[] = [
    { regra: "grupo_teste", ok: e.grupo === "teste", detalhe: e.grupo === "teste" ? "No grupo de teste (o sorteio põe 8 em cada 10 clientes aqui)" : "No grupo de controle (o sorteio põe 2 em cada 10 clientes aqui): não recebe convite, para servir de comparação" },
    { regra: "pedido_confirmado", ok: e.statusPedidoAtual !== "cancelado", detalhe: e.statusPedidoAtual !== "cancelado" ? "Pedido de hoje confirmado" : "Pedido de hoje cancelado" },
    {
      regra: "pedidos_recentes",
      ok: pedidos60 >= c.pedidosMinimos,
      detalhe: `${pedidos60} pedido(s) deste restaurante nos últimos ${c.janelaPedidosDias} dias (mínimo ${c.pedidosMinimos})`,
    },
    {
      regra: "distancia",
      ok: e.distanciaKm <= c.distanciaMaximaKm,
      detalhe: `Mora a ${e.distanciaKm.toFixed(1).replace(".", ",")} km (máximo ${c.distanciaMaximaKm} km)`,
    },
    {
      regra: "campanha_ativa",
      ok: vigente,
      detalhe: vigente
        ? "Restaurante no Comer Fora, com campanha ativa e aprovada"
        : e.participaComerFora
          ? "Restaurante sem campanha ativa e aprovada"
          : "Restaurante fora do Comer Fora",
    },
    {
      regra: "horario_proximo",
      ok: !!janela,
      detalhe: janela ? `Próximo horário tranquilo: ${NOMES_DIAS[janela.dia]} ${janela.data.slice(8)}/${janela.data.slice(5, 7)}, ${e.campanha!.hora_inicio}h` : `Nenhum horário da campanha nos próximos ${c.horizonteDias} dias`,
    },
    {
      regra: "intervalo_convites",
      ok: diasDesdeUltimo >= c.intervaloEntreConvitesDias,
      detalhe:
        diasDesdeUltimo >= c.intervaloEntreConvitesDias
          ? `Nenhum convite nos últimos ${c.intervaloEntreConvitesDias} dias`
          : `Já recebeu um convite há ${Math.floor(diasDesdeUltimo)} dia(s)`,
    },
    {
      regra: "limite_diario",
      ok: !!e.campanha && e.convitesHojeDoRestaurante < e.campanha.limite_diario,
      detalhe: e.campanha
        ? `${e.convitesHojeDoRestaurante} de ${e.campanha.limite_diario} convites usados hoje`
        : "Sem campanha, sem limite diário",
    },
    { regra: "tipo_convite", ok: tipo.ok, detalhe: tipo.detalhe },
  ];
  return {
    elegivel: verificacoes.every((v) => v.ok),
    tipo: tipo.tipo,
    faltamSelos: tipo.faltamSelos,
    verificacoes,
    proximaJanela: janela,
  };
}

// Quando há mais elegíveis que convites: primeiro "primeira visita", depois "volta".
// Dentro de cada tipo, quem pede cada vez menos vem primeiro. Empate: quem mais pediu
// nos últimos 60 dias; depois o id, para o resultado ser sempre o mesmo.
export function priorizar<T extends { id: string; tipo: TipoConvite; datasPedidos: string[] }>(candidatos: T[], vagas: number, agora: Date) {
  const comInfo = candidatos.map((c) => ({
    c,
    primeira: c.tipo === "primeira_visita",
    queda: frequenciaEmQueda(c.datasPedidos, agora).emQueda,
    total: pedidosEntre(c.datasPedidos, agora, REGRAS.convite.janelaPedidosDias, 0),
  }));
  comInfo.sort(
    (a, b) => Number(b.primeira) - Number(a.primeira) || Number(b.queda) - Number(a.queda) || b.total - a.total || a.c.id.localeCompare(b.c.id),
  );
  return comInfo.slice(0, Math.max(0, vagas)).map((x) => x.c);
}

// Convite de volta para quem fez check-in pelo QR sem convite (6.5, cenário do Rafael).
// Valem só as condições que fazem sentido para quem já está no salão: grupo de teste,
// campanha ativa, horário nos próximos 7 dias, intervalo entre convites e limite diário.
export function verificarConviteQrMesa(
  e: Omit<EntradaElegibilidade, "statusPedidoAtual" | "datasPedidos" | "distanciaKm" | "historico">,
) {
  const r = verificarElegibilidade({
    ...e,
    statusPedidoAtual: "confirmado",
    datasPedidos: [],
    distanciaKm: 0,
    historico: { ultimoCheckinEm: null, cartelaAberta: null },
  });
  const naoValem = ["pedido_confirmado", "pedidos_recentes", "distancia", "tipo_convite"];
  const verificacoes = r.verificacoes.filter((v) => !naoValem.includes(v.regra));
  return { elegivel: verificacoes.every((v) => v.ok), tipo: "volta" as TipoConvite, verificacoes, proximaJanela: r.proximaJanela };
}
