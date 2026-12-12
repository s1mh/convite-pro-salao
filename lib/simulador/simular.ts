// 8.3 Simulador "Simular 4 semanas". Função pura: recebe os dados do banco e devolve as
// linhas a gravar. Usa o MESMO motor de regras do produto: verificarElegibilidade (6.2)
// decide quem recebe e de que tipo; avaliarCheckin (6.5) decide benefícios, selos e cartela.
//
// Fase 1: passa os pedidos das últimas 4 semanas pelas regras do convite e sorteia o que
//         cada cliente faz (salvar, visitar, voltar, visita espontânea).
// Fase 2: põe todas as visitas em ordem de data e faz o check-in de cada uma, para a
//         cartela, os selos e os limites do dia saírem sempre na ordem certa.
//
// - Grupo de teste elegível: recebe o convite.
// - Grupo de controle elegível: não recebe, mas fica registrado como "teria recebido".
// - Visitas espontâneas acontecem nos dois grupos, com a mesma taxa.
import { criarSorteio } from "@/scripts/seed/dados";
import { textoPadraoConvite } from "@/lib/textos/convite";
import { REGRAS } from "@/lib/regras/config";
import { avaliarCheckin, validadeBeneficio, validadeCartela } from "@/lib/regras/beneficios";
import { distanciaKm } from "@/lib/regras/distancia";
import { verificarElegibilidade, type HistoricoSalao } from "@/lib/regras/elegibilidade";
import { instanteLocal, mesmoDia, momentoLocal } from "@/lib/regras/horario";
import type { Campanha, TipoConvite } from "@/lib/regras/tipos";

const DIA_MS = 24 * 60 * 60 * 1000;

export type EntradaSimulacao = {
  agora: Date;
  restaurantes: { id: string; latitude: number; longitude: number; participa_comer_fora: boolean }[];
  mesas: { id: string; restaurant_id: string }[];
  cardapio: { id: string; nome: string }[];
  clientes: { id: string; primeiro_nome: string; latitude: number; longitude: number; grupo: "teste" | "controle"; device_id: string }[];
  pedidos: { id: string; customer_id: string; restaurant_id: string; criado_em: string; subtotal: number; taxa_entrega: number; taxa_servico: number; itens: unknown }[];
  campanhas: Campanha[]; // uma campanha simulada por restaurante com salão
  // Histórico do salão que já está no banco (seed e demo).
  historico: {
    checkins: { customer_id: string; restaurant_id: string; criado_em: string }[];
    cartelas: { id: string; customer_id: string; restaurant_id: string; selos_necessarios: number; premio_item: string; criado_em: string; valida_ate: string; concluida_em: string | null }[];
    selos: { stamp_card_id: string; quantidade: number; criado_em: string }[];
    usos: { customer_id: string; restaurant_id: string; tipo: string }[];
  };
  config?: Partial<typeof REGRAS.simulador>;
};

type Cartela = { id: string; customer_id: string; restaurant_id: string; necessarios: number; premio_item: string; criado: number; valida_ate: number; concluida: number | null; selos: { t: number; q: number }[] };
type VisitaPlanejada = { clienteId: string; restId: string; quando: Date; conviteId: string | null };

export function simular(e: EntradaSimulacao) {
  const cfg = { ...REGRAS.simulador, ...e.config };
  const s = criarSorteio(cfg.semente);
  const agora = e.agora.getTime();
  const inicio = agora - cfg.semanas * 7 * DIA_MS;
  const id = (prefixo: string, n: number) => `sim_${prefixo}_${String(n).padStart(5, "0")}`;
  const cont = { conv: 0, chk: 0, uso: 0, ped: 0, cart: 0, selo: 0 };
  const t = (iso: string) => new Date(iso).getTime();
  const chave = (c: string, r: string) => `${c}|${r}`;

  const rest = new Map(e.restaurantes.map((r) => [r.id, r]));
  const campanhaDo = new Map(e.campanhas.map((c) => [c.restaurant_id, { ...c, status: "ativa" as const }]));
  const cliente = new Map(e.clientes.map((c) => [c.id, c]));
  const nomeItem = new Map(e.cardapio.map((i) => [i.id, i.nome]));
  const mesasDo = (r: string) => e.mesas.filter((m) => m.restaurant_id === r);
  const pedidosOrdenados = [...e.pedidos].sort((a, b) => a.criado_em.localeCompare(b.criado_em));

  // Estado do salão por cliente e restaurante: check-ins e cartelas (do banco e simulados).
  const checkinsDe = new Map<string, number[]>();
  for (const c of e.historico.checkins) checkinsDe.set(chave(c.customer_id, c.restaurant_id), [...(checkinsDe.get(chave(c.customer_id, c.restaurant_id)) ?? []), t(c.criado_em)]);
  const cartelasDe = new Map<string, Cartela[]>();
  for (const c of e.historico.cartelas) {
    const k = chave(c.customer_id, c.restaurant_id);
    const selos = e.historico.selos.filter((x) => x.stamp_card_id === c.id).map((x) => ({ t: t(x.criado_em), q: x.quantidade }));
    cartelasDe.set(k, [...(cartelasDe.get(k) ?? []), {
      id: c.id, customer_id: c.customer_id, restaurant_id: c.restaurant_id, necessarios: c.selos_necessarios, premio_item: c.premio_item,
      criado: t(c.criado_em), valida_ate: t(c.valida_ate), concluida: c.concluida_em ? t(c.concluida_em) : null, selos,
    }]);
  }
  const usouDoisPorUm = new Set(e.historico.usos.filter((u) => u.tipo === "dois_por_um").map((u) => chave(u.customer_id, u.restaurant_id)));

  const cartelaAbertaEm = (k: string, m: number) =>
    (cartelasDe.get(k) ?? []).find((c) => c.criado <= m && (c.concluida === null || c.concluida > m) && c.valida_ate > m) ?? null;
  const historicoEm = (k: string, m: number): HistoricoSalao => {
    const antes = (checkinsDe.get(k) ?? []).filter((x) => x < m);
    const c = cartelaAbertaEm(k, m);
    return {
      ultimoCheckinEm: antes.length ? new Date(Math.max(...antes)).toISOString() : null,
      cartelaAberta: c ? { selos: c.selos.filter((x) => x.t <= m).reduce((a, x) => a + x.q, 0), necessarios: c.necessarios, valida_ate: new Date(c.valida_ate).toISOString() } : null,
    };
  };

  const elegiveis: { customer_id: string; campaign_id: string; restaurant_id: string; grupo: "teste" | "controle"; tipo: TipoConvite; criado_em: string; simulado: true }[] = [];
  const convites: Record<string, unknown>[] = [];
  const pedidosRemovidos: string[] = [];
  const pedidosNovos: Record<string, unknown>[] = [];
  const planejadas: VisitaPlanejada[] = [];

  const ultimoConvite = new Map<string, number>();
  const convitesNoDia = new Map<string, number>();
  const jaElegivel = new Set<string>();
  const acumulado = new Map<string, number>();
  const espontaneas = { teste: 0.5, controle: 0.5 };

  // Um momento qualquer com o salão aberto (11h às 23h), entre dois instantes.
  const momentoQualquer = (de: number, ate: number) => {
    const { data } = momentoLocal(new Date(de + s.numero() * (ate - de)));
    const m = new Date(instanteLocal(data, s.inteiro(11, 22)).getTime() + s.inteiro(0, 59) * 60000);
    return m.getTime() > ate ? new Date(m.getTime() - DIA_MS) : m;
  };
  // Um momento dentro da janela da campanha, até 14 dias depois do convite.
  const momentoNaJanela = (de: number, c: Campanha) => {
    const opcoes: string[] = [];
    for (let d = 1; d <= 14; d++) {
      const { data, dia } = momentoLocal(new Date(de + d * DIA_MS));
      if (c.dias.includes(dia)) opcoes.push(data);
    }
    if (!opcoes.length) return null;
    return new Date(instanteLocal(s.item(opcoes), s.inteiro(c.hora_inicio, c.hora_fim - 1)).getTime() + s.inteiro(0, 59) * 60000);
  };

  // Fase 1: convites e sorteios.
  for (const p of pedidosOrdenados) {
    const momento = new Date(p.criado_em);
    const m = momento.getTime();
    if (m < inicio || m > agora) continue;
    const c = cliente.get(p.customer_id);
    const campanha = campanhaDo.get(p.restaurant_id);
    const r = rest.get(p.restaurant_id);
    if (!c || !campanha || !r) continue;
    const k = chave(c.id, r.id);
    if (jaElegivel.has(`${c.id}|${campanha.id}`)) continue; // na simulação, um convite por cliente por campanha

    const dia = momentoLocal(momento).data;
    const chaveDia = `${campanha.id}|${c.grupo}|${dia}`;
    const datas = pedidosOrdenados.filter((x) => x.customer_id === c.id && x.restaurant_id === r.id && x.criado_em <= p.criado_em).map((x) => x.criado_em);
    const ultimo = ultimoConvite.get(c.id);
    // O grupo entra como "teste" para descobrir quem do controle TERIA recebido.
    const r62 = verificarElegibilidade({
      agora: momento,
      grupo: "teste",
      statusPedidoAtual: "confirmado",
      datasPedidos: datas,
      distanciaKm: distanciaKm(c, r),
      campanha,
      participaComerFora: r.participa_comer_fora,
      historico: historicoEm(k, m),
      ultimoConviteEm: ultimo ? new Date(ultimo).toISOString() : null,
      convitesHojeDoRestaurante: convitesNoDia.get(chaveDia) ?? 0,
    });
    if (!r62.elegivel) continue;

    jaElegivel.add(`${c.id}|${campanha.id}`);
    ultimoConvite.set(c.id, m);
    convitesNoDia.set(chaveDia, (convitesNoDia.get(chaveDia) ?? 0) + 1);
    elegiveis.push({ customer_id: c.id, campaign_id: campanha.id, restaurant_id: r.id, grupo: c.grupo, tipo: r62.tipo, criado_em: p.criado_em, simulado: true });
    const fimJanela = Math.min(agora, m + REGRAS.resultados.janelaVisitaDias * DIA_MS);

    // Visita espontânea, nos dois grupos, na mesma taxa (soma por grupo; o sorteio decide quando).
    espontaneas[c.grupo] += cfg.taxaEspontanea;
    if (espontaneas[c.grupo] >= 1) {
      espontaneas[c.grupo] -= 1;
      planejadas.push({ clienteId: c.id, restId: r.id, quando: momentoQualquer(m + DIA_MS, fimJanela + 1), conviteId: null });
    }

    // Delivery depois do convite (guarda-corpo): os pedidos do banco depois desse momento saem
    // da conta e o simulador gera outros no ritmo do próprio cliente. O teste recebe o efeito configurado.
    const daqui = pedidosOrdenados.filter((x) => x.customer_id === c.id && x.restaurant_id === r.id);
    const antes = daqui.filter((x) => t(x.criado_em) >= m - 28 * DIA_MS && t(x.criado_em) < m).length;
    for (const x of daqui) if (t(x.criado_em) > m) pedidosRemovidos.push(x.id);
    const fator = c.grupo === "teste" ? 1 + cfg.efeitoDelivery : 1;
    let acc = (acumulado.get(c.grupo) ?? 0.5) + (antes / 28) * ((agora - m) / DIA_MS) * fator;
    for (; acc >= 1; acc -= 1) {
      let quando = momentoQualquer(Math.min(m + DIA_MS, agora), agora);
      if (quando.getTime() <= m || quando.getTime() > agora) quando = new Date(m + s.numero() * (agora - m));
      pedidosNovos.push({ ...p, id: id("ped", ++cont.ped), criado_em: quando.toISOString(), status: "entregue", cupom: 0, simulado: true });
    }
    acumulado.set(c.grupo, acc);

    if (c.grupo !== "teste") continue;

    // Grupo de teste: convite, salvar, visita no horário do convite e retorno.
    const conviteId = id("conv", ++cont.conv);
    const favorito = (p.itens as { nome?: string }[] | null)?.[0]?.nome ?? nomeItem.get(campanha.item_2por1) ?? "prato";
    const texto = textoPadraoConvite({
      primeiroNome: c.primeiro_nome, tipo: r62.tipo, pratoFavorito: favorito,
      bonus: campanha.bonus_tipo === "cortesia" ? { tipo: "cortesia", item: nomeItem.get(campanha.bonus_item!) ?? "sobremesa" } : { tipo: "selo_dobro" },
      dias: campanha.dias, horaInicio: campanha.hora_inicio, horaFim: campanha.hora_fim, faltamSelos: r62.faltamSelos,
    });
    const salvou = s.numero() < cfg.taxaAceite;
    const salvoEm = salvou ? new Date(m + s.inteiro(1, 20) * 60000) : null;
    const visita = salvou && s.numero() < cfg.taxaVisita ? momentoNaJanela(m, campanha) : null;
    const visitou = !!visita && visita.getTime() <= agora;
    convites.push({
      id: conviteId,
      campaign_id: campanha.id,
      customer_id: c.id,
      delivery_order_id: p.id.startsWith("sim_") ? null : p.id,
      tipo: r62.tipo,
      origem: "pos_pedido",
      titulo: texto.titulo,
      texto: texto.texto,
      mostrado_em: p.criado_em,
      salvo_em: salvoEm?.toISOString() ?? null,
      expira_em: validadeBeneficio(salvoEm ?? momento).toISOString(),
      status: salvou ? "salvo" : "mostrado", // vira "usado" na fase 2
      simulado: true,
    });
    if (visitou) {
      planejadas.push({ clienteId: c.id, restId: r.id, quando: visita, conviteId });
      if (s.numero() < cfg.taxaSegundaVisita) {
        const volta = momentoQualquer(visita.getTime() + 5 * DIA_MS, visita.getTime() + 20 * DIA_MS);
        if (volta.getTime() <= agora) planejadas.push({ clienteId: c.id, restId: r.id, quando: volta, conviteId: null });
      }
    }
  }

  // Um aparelho com 4 contas fazendo check-in no mesmo dia: o 4º é marcado como suspeito (6.5).
  const compartilhado = e.clientes.filter((c) => c.device_id.startsWith("disp_compartilhado"));
  const restSuspeito = e.campanhas[0]?.restaurant_id;
  if (compartilhado.length > REGRAS.checkin.contasPorAparelhoPorDia && restSuspeito) {
    const { data } = momentoLocal(new Date(agora - 3 * DIA_MS));
    compartilhado.forEach((c, i) => planejadas.push({ clienteId: c.id, restId: restSuspeito, quando: new Date(instanteLocal(data, 20).getTime() + i * 7 * 60000), conviteId: null }));
  }

  // Fase 2: check-ins em ordem de data, pelo motor do produto.
  const checkins: Record<string, unknown>[] = [];
  const cartelasNovas: Record<string, unknown>[] = [];
  const cartelasConcluidas: { id: string; concluida_em: string }[] = []; // cartelas do banco que fecharam na simulação
  const selos: Record<string, unknown>[] = [];
  const usos: Record<string, unknown>[] = [];
  const convitePorId = new Map(convites.map((c) => [c.id as string, c]));
  const usosNoDia = new Map<string, number>();
  const contasNoAparelho = new Map<string, Set<string>>();

  planejadas.sort((a, b) => a.quando.getTime() - b.quando.getTime() || a.clienteId.localeCompare(b.clienteId));
  for (const v of planejadas) {
    const c = cliente.get(v.clienteId)!;
    const campanha = campanhaDo.get(v.restId)!;
    const m = v.quando.getTime();
    const k = chave(c.id, v.restId);
    const dia = momentoLocal(v.quando).data;
    const aparelho = `${c.device_id}|${dia}`;
    contasNoAparelho.set(aparelho, (contasNoAparelho.get(aparelho) ?? new Set()).add(c.id));
    const convite = v.conviteId ? convitePorId.get(v.conviteId)! : null;
    const aberta = cartelaAbertaEm(k, m);
    const resultado = avaliarCheckin({
      agora: v.quando,
      restaurante: { usa_palavra_do_dia: false, raio_gps_m: REGRAS.checkin.raioGpsMetrosPadrao },
      porta: { tipo: "qr_mesa", tokenValido: true, mesaDoRestaurante: true },
      palavra: null,
      consentiuRegistroVisita: true,
      campanha,
      beneficioSalvo: convite ? { tipo: convite.tipo as TipoConvite, status: convite.status as "salvo", expira_em: convite.expira_em as string } : null,
      jaUsouDoisPorUm: usouDoisPorUm.has(k),
      jaFezCheckinHoje: (checkinsDe.get(k) ?? []).some((x) => mesmoDia(new Date(x), v.quando)),
      usosHojeNoRestaurante: usosNoDia.get(`${v.restId}|${dia}`) ?? 0,
      contasNoAparelhoHoje: contasNoAparelho.get(aparelho)!.size,
      cartelaAberta: aberta ? { selos: aberta.selos.filter((x) => x.t <= m).reduce((a, x) => a + x.q, 0), necessarios: aberta.necessarios, valida_ate: new Date(aberta.valida_ate).toISOString() } : null,
    });
    if (!resultado.feito) continue;

    const checkinId = id("chk", ++cont.chk);
    const mesas = mesasDo(v.restId);
    checkins.push({
      id: checkinId, customer_id: c.id, restaurant_id: v.restId, campaign_id: campanha.id, invite_id: v.conviteId,
      table_id: mesas.length ? s.item(mesas).id : null, origem: "qr_mesa", distancia_m: null,
      criado_em: v.quando.toISOString(), em_horario_ocioso: resultado.emHorarioOcioso, device_id: c.device_id,
      suspeito: resultado.suspeito, simulado: true,
    });
    checkinsDe.set(k, [...(checkinsDe.get(k) ?? []), m]);
    if (convite && resultado.usarBeneficioSalvo) convite.status = "usado";

    // Cartela e selos.
    let cartela = aberta;
    if (resultado.cartela && resultado.selos > 0) {
      if (!cartela) {
        cartela = {
          id: id("cart", ++cont.cart), customer_id: c.id, restaurant_id: v.restId, necessarios: campanha.selos_cartela,
          premio_item: campanha.premio_item, criado: m, valida_ate: validadeCartela(v.quando).getTime(), concluida: null, selos: [],
        };
        cartelasDe.set(k, [...(cartelasDe.get(k) ?? []), cartela]);
        cartelasNovas.push({
          id: cartela.id, customer_id: c.id, restaurant_id: v.restId, campaign_id: campanha.id, selos_necessarios: cartela.necessarios,
          premio_item: cartela.premio_item, criado_em: v.quando.toISOString(), valida_ate: new Date(cartela.valida_ate).toISOString(), concluida_em: null, simulado: true,
        });
      }
      const q = resultado.cartela.selosDepois - resultado.cartela.selosAntes;
      cartela.selos.push({ t: m, q });
      selos.push({ id: id("selo", ++cont.selo), stamp_card_id: cartela.id, customer_id: c.id, restaurant_id: v.restId, checkin_id: checkinId, quantidade: Math.max(1, q), criado_em: v.quando.toISOString(), simulado: true });
      if (resultado.cartela.completou) {
        cartela.concluida = m;
        const nova = cartelasNovas.find((x) => x.id === cartela!.id);
        if (nova) nova.concluida_em = v.quando.toISOString();
        else cartelasConcluidas.push({ id: cartela.id, concluida_em: v.quando.toISOString() });
      }
    }

    // Benefícios mostrados ao atendente.
    const itemDo = { dois_por_um: campanha.item_2por1, cortesia: campanha.bonus_item, premio: cartela?.premio_item ?? campanha.premio_item };
    for (const tipo of resultado.beneficios) {
      usos.push({
        id: id("uso", ++cont.uso), customer_id: c.id, restaurant_id: v.restId, campaign_id: campanha.id, checkin_id: checkinId,
        tipo, menu_item_id: itemDo[tipo], usado_em: new Date(m + 5 * 60000).toISOString(), simulado: true,
      });
      if (tipo === "dois_por_um") usouDoisPorUm.add(k);
      if (tipo !== "premio") usosNoDia.set(`${v.restId}|${dia}`, (usosNoDia.get(`${v.restId}|${dia}`) ?? 0) + 1);
    }
  }

  return { elegiveis, convites, checkins, cartelas: cartelasNovas, cartelasConcluidas, selos, usos, pedidosRemovidos, pedidosNovos };
}
