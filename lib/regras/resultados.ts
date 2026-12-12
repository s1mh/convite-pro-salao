// Seção 10: métricas do painel de resultados. Funções puras: recebem as linhas do banco
// e devolvem os números. A IA do resumo semanal só lê estes números prontos.
import { REGRAS } from "./config";

const DIA_MS = 24 * 60 * 60 * 1000;

export type LinhaElegivel = { customer_id: string; restaurant_id: string; grupo: "teste" | "controle"; tipo: "primeira_visita" | "volta"; criado_em: string; simulado: boolean };
export type LinhaConvite = { customer_id: string; restaurant_id: string; mostrado_em: string; salvo_em: string | null; simulado: boolean };
export type LinhaCheckin = { customer_id: string; restaurant_id: string; criado_em: string; em_horario_ocioso: boolean; simulado: boolean };
// custo: custo do item dado (prato do 2 por 1, cortesia ou prêmio), do cardápio.
export type LinhaUso = { restaurant_id: string; usado_em: string; tipo: "dois_por_um" | "cortesia" | "premio"; custo: number; simulado: boolean };
export type LinhaPedido = { customer_id: string; restaurant_id: string; criado_em: string };
export type LinhaCampanha = { restaurant_id: string; aprovada_em: string | null };

export type EntradaResultados = {
  agora: Date;
  dias: number; // tamanho do período analisado (4 semanas)
  restauranteId?: string; // sem ele, soma todos os restaurantes (visão iFood)
  restaurantesComSalao: number;
  elegiveis: LinhaElegivel[];
  convites: LinhaConvite[];
  checkins: LinhaCheckin[];
  usos: LinhaUso[];
  pedidos: LinhaPedido[];
  campanhas: LinhaCampanha[];
};

const t = (iso: string) => new Date(iso).getTime();
const taxa = (a: number, b: number) => (b > 0 ? a / b : null);

export function calcularResultados(e: EntradaResultados) {
  const R = REGRAS.resultados;
  const fim = e.agora.getTime();
  const inicio = fim - e.dias * DIA_MS;
  const doRest = <T extends { restaurant_id: string }>(l: T[]) => (e.restauranteId ? l.filter((x) => x.restaurant_id === e.restauranteId) : l);
  const noPeriodo = (iso: string) => t(iso) >= inicio && t(iso) <= fim;

  // Métrica principal e incrementalidade: só convites de primeira visita (seção 10).
  const elegiveis = doRest(e.elegiveis).filter((x) => noPeriodo(x.criado_em) && x.tipo === "primeira_visita");
  const elegiveisVolta = doRest(e.elegiveis).filter((x) => noPeriodo(x.criado_em) && x.tipo === "volta");
  const checkins = doRest(e.checkins).filter((x) => t(x.criado_em) <= fim);
  const chave = (c: string, r: string) => `${c}|${r}`;

  // Check-ins de cada cliente em cada restaurante, em ordem.
  const checkinsPor = new Map<string, number[]>();
  for (const c of checkins) {
    const k = chave(c.customer_id, c.restaurant_id);
    checkinsPor.set(k, [...(checkinsPor.get(k) ?? []), t(c.criado_em)]);
  }
  const visitasDepois = (x: LinhaElegivel) =>
    (checkinsPor.get(chave(x.customer_id, x.restaurant_id)) ?? []).filter((m) => m > t(x.criado_em) && m <= t(x.criado_em) + R.janelaVisitaDias * DIA_MS).length;

  // Pedidos de delivery de cada cliente em cada restaurante.
  const pedidosPor = new Map<string, number[]>();
  for (const p of doRest(e.pedidos)) {
    const k = chave(p.customer_id, p.restaurant_id);
    pedidosPor.set(k, [...(pedidosPor.get(k) ?? []), t(p.criado_em)]);
  }

  const grupo = (g: "teste" | "controle") => {
    const lista = elegiveis.filter((x) => x.grupo === g);
    const visitas = lista.map(visitasDepois);
    const visitaram = visitas.filter((v) => v >= 1).length;
    const voltaram = visitas.filter((v) => v >= 2).length;
    // Delivery depois do convite comparado com o esperado no ritmo de cada cliente
    // nas 4 semanas anteriores. Cada cliente é comparado com ele mesmo.
    let esperados = 0, depois = 0;
    for (const x of lista) {
      const ped = pedidosPor.get(chave(x.customer_id, x.restaurant_id)) ?? [];
      const m = t(x.criado_em);
      const antes = ped.filter((p) => p >= m - 28 * DIA_MS && p < m).length;
      esperados += (antes / 28) * ((fim - m) / DIA_MS);
      depois += ped.filter((p) => p > m && p <= fim).length;
    }
    return {
      clientes: lista.length, visitaram, voltaram, taxaVisita: taxa(visitaram, lista.length),
      pedidosDepois: depois, pedidosEsperados: esperados, deliveryContraEsperado: taxa(depois, esperados),
    };
  };
  const teste = grupo("teste");
  const controle = grupo("controle");

  // Incrementalidade: taxa de visita do teste menos a do controle.
  const incremento = teste.taxaVisita !== null && controle.taxaVisita !== null ? teste.taxaVisita - controle.taxaVisita : null;
  const visitasAMais = incremento === null ? null : Math.round(incremento * teste.clientes);

  // Guarda-corpo: quanto o delivery do teste mudou, descontando o que mudou no controle no mesmo período.
  const mt = teste.deliveryContraEsperado, mc = controle.deliveryContraEsperado;
  const variacaoDelivery = mt !== null && mc ? mt / mc - 1 : null;

  // Funil do grupo de teste.
  const elegTeste = new Set(elegiveis.filter((x) => x.grupo === "teste").map((x) => chave(x.customer_id, x.restaurant_id)));
  const salvaram = new Set(
    doRest(e.convites)
      .filter((c) => c.salvo_em && noPeriodo(c.mostrado_em) && elegTeste.has(chave(c.customer_id, c.restaurant_id)))
      .map((c) => chave(c.customer_id, c.restaurant_id)),
  ).size;

  // Eficiência e retorno, sobre todos os check-ins do período.
  const checkinsPeriodo = checkins.filter((c) => noPeriodo(c.criado_em));
  const ociosos = checkinsPeriodo.filter((c) => c.em_horario_ocioso).length;
  const porCliente = new Map<string, number>();
  for (const c of checkinsPeriodo) porCliente.set(chave(c.customer_id, c.restaurant_id), (porCliente.get(chave(c.customer_id, c.restaurant_id)) ?? 0) + 1);
  const clientesComVisita = porCliente.size;
  const clientesComDuas = [...porCliente.values()].filter((n) => n >= 2).length;

  // Custo: custo dos itens dados (2 por 1, cortesias e prêmios) dividido pelas visitas a mais.
  // Esse custo é do restaurante; para o iFood, o canal é quase de graça.
  const usos = doRest(e.usos).filter((u) => noPeriodo(u.usado_em));
  const custoBeneficios = usos.reduce((s, u) => s + Number(u.custo), 0);
  const custoPorTipo = { dois_por_um: 0, cortesia: 0, premio: 0 };
  for (const u of usos) custoPorTipo[u.tipo] += Number(u.custo);
  const custoPorVisitaAMais = visitasAMais && visitasAMais > 0 ? custoBeneficios / visitasAMais : null;

  // Ativação: restaurantes com campanha aprovada e pelo menos 1 check-in na última semana.
  const semana = fim - R.semanaAtivaDias * DIA_MS;
  const comCampanha = new Set(e.campanhas.filter((c) => c.aprovada_em && t(c.aprovada_em) <= fim).map((c) => c.restaurant_id));
  const comCheckin = new Set(e.checkins.filter((c) => t(c.criado_em) > semana && t(c.criado_em) <= fim).map((c) => c.restaurant_id));
  const restaurantesAtivos = [...comCampanha].filter((r) => comCheckin.has(r)).length;

  const simulado = [elegiveis, checkinsPeriodo, usos].some((l) => l.some((x) => x.simulado));

  return {
    simulado,
    teste,
    controle,
    incremento,
    visitasAMais,
    variacaoDelivery,
    amostraPequena: controle.clientes < R.amostraMinimaControle,
    alertaDelivery: variacaoDelivery !== null && variacaoDelivery < R.alertaDeliveryAbaixoDe && controle.clientes >= R.amostraMinimaControle,
    funil: { convidados: teste.clientes, salvaram, primeiraVisita: teste.visitaram, voltaram: teste.voltaram },
    taxaPrimeiraVisita: teste.taxaVisita,
    segundaVisita: { clientes: clientesComDuas, de: clientesComVisita, taxa: taxa(clientesComDuas, clientesComVisita) },
    eficiencia: { ociosos, total: checkinsPeriodo.length, taxa: taxa(ociosos, checkinsPeriodo.length) },
    custoBeneficios,
    custoPorTipo,
    usos: usos.length,
    convitesVolta: elegiveisVolta.filter((x) => x.grupo === "teste").length,
    custoPorVisitaAMais,
    ativacao: { ativos: restaurantesAtivos, total: e.restaurantesComSalao },
  };
}
export type Resultados = ReturnType<typeof calcularResultados>;
