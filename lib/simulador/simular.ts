// 8.3 Simulador "Simular 4 semanas". Função pura: recebe os dados do seed e devolve
// as linhas a gravar. Passa os pedidos reais das últimas 4 semanas pelo MESMO motor
// de regras do produto (verificarElegibilidade) e sorteia o que os clientes fazem.
//
// - Grupo de teste elegível: recebe o convite.
// - Grupo de controle elegível: não recebe, mas fica registrado como "teria recebido".
// - Visitas espontâneas acontecem nos dois grupos, com a mesma taxa.
import { criarSorteio } from "@/scripts/seed/dados";
import { textoPadraoConvite } from "@/lib/textos/convite";
import { REGRAS } from "@/lib/regras/config";
import { distanciaKm } from "@/lib/regras/distancia";
import { verificarElegibilidade } from "@/lib/regras/elegibilidade";
import { classificarOcupacao, instanteLocal, momentoLocal } from "@/lib/regras/horario";
import type { Campanha, Ocupacao } from "@/lib/regras/tipos";

const DIA_MS = 24 * 60 * 60 * 1000;

export type EntradaSimulacao = {
  agora: Date;
  restaurantes: { id: string; latitude: number; longitude: number; ticket_medio: number }[];
  mesas: { id: string; restaurant_id: string }[];
  ocupacoes: (Ocupacao & { restaurant_id: string })[];
  clientes: { id: string; primeiro_nome: string; latitude: number; longitude: number; grupo: "teste" | "controle"; device_id: string }[];
  pedidos: { id: string; customer_id: string; restaurant_id: string; criado_em: string; subtotal: number; taxa_entrega: number; taxa_servico: number; itens: unknown }[];
  campanhas: Campanha[]; // uma campanha simulada por restaurante com salão
  config?: Partial<typeof REGRAS.simulador>;
};

export function simular(e: EntradaSimulacao) {
  const cfg = { ...REGRAS.simulador, ...e.config };
  const s = criarSorteio(cfg.semente);
  const agora = e.agora.getTime();
  const inicio = agora - cfg.semanas * 7 * DIA_MS;
  const idTempo = (prefixo: string, n: number) => `sim_${prefixo}_${String(n).padStart(5, "0")}`;
  let nConvite = 0, nCheckin = 0, nUso = 0, nPedido = 0;

  const rest = new Map(e.restaurantes.map((r) => [r.id, r]));
  const campanhaDo = new Map(e.campanhas.map((c) => [c.restaurant_id, c]));
  const mesasDo = (r: string) => e.mesas.filter((m) => m.restaurant_id === r);
  const ocioso = (r: string, quando: Date) => {
    const { dia, hora } = momentoLocal(quando);
    const o = e.ocupacoes.find((x) => x.restaurant_id === r && x.dia_semana === dia && x.hora === hora);
    return o ? classificarOcupacao(o.ocupacao_media) === "ocioso" : false;
  };
  const cliente = new Map(e.clientes.map((c) => [c.id, c]));
  const pedidosOrdenados = [...e.pedidos].sort((a, b) => a.criado_em.localeCompare(b.criado_em));

  const elegiveis: { customer_id: string; campaign_id: string; restaurant_id: string; grupo: "teste" | "controle"; criado_em: string; simulado: true }[] = [];
  const convites: Record<string, unknown>[] = [];
  const checkins: Record<string, unknown>[] = [];
  const usos: Record<string, unknown>[] = [];
  const pedidosRemovidos: string[] = [];
  const pedidosNovos: Record<string, unknown>[] = [];

  const ultimoConvite = new Map<string, number>(); // por cliente, separado por grupo (o controle só "teria recebido")
  const convitesNoDia = new Map<string, number>();
  const jaElegivel = new Set<string>();
  const acumulado = new Map<string, number>(); // por grupo, somando todos os restaurantes
  const espontaneas = { teste: 0.5, controle: 0.5 };
  const t = (iso: string) => new Date(iso).getTime();

  const novoCheckin = (clienteId: string, restId: string, quando: Date, conviteId: string | null, extra: Partial<{ device_id: string; suspeito: boolean }> = {}) => {
    const mesas = mesasDo(restId);
    const id = idTempo("chk", ++nCheckin);
    checkins.push({
      id,
      customer_id: clienteId,
      restaurant_id: restId,
      table_id: mesas.length ? s.item(mesas).id : null,
      invite_id: conviteId,
      criado_em: quando.toISOString(),
      em_horario_ocioso: ocioso(restId, quando),
      device_id: extra.device_id ?? cliente.get(clienteId)!.device_id,
      suspeito: extra.suspeito ?? false,
      simulado: true,
    });
    return id;
  };
  // Um momento qualquer com o salão aberto (11h às 23h), entre dois instantes.
  const momentoQualquer = (de: number, ate: number) => {
    const { data } = momentoLocal(new Date(de + s.numero() * (ate - de)));
    const m = new Date(instanteLocal(data, s.inteiro(11, 22)).getTime() + s.inteiro(0, 59) * 60000);
    return m.getTime() > ate ? new Date(m.getTime() - DIA_MS) : m; // nunca depois do fim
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

  for (const p of pedidosOrdenados) {
    const momento = new Date(p.criado_em);
    if (momento.getTime() < inicio || momento.getTime() > agora) continue;
    const c = cliente.get(p.customer_id);
    const campanha = campanhaDo.get(p.restaurant_id);
    const r = rest.get(p.restaurant_id);
    if (!c || !campanha || !r) continue;
    const k = `${c.id}|${campanha.id}`;
    if (jaElegivel.has(k)) continue; // na simulação, um convite por cliente por campanha

    const dia = momentoLocal(momento).data;
    const chaveDia = `${campanha.id}|${c.grupo}|${dia}`;
    const datas = pedidosOrdenados.filter((x) => x.customer_id === c.id && x.restaurant_id === r.id && x.criado_em <= p.criado_em).map((x) => x.criado_em);
    const ultimo = ultimoConvite.get(c.id);
    // O mesmo motor do produto. O grupo entra como "teste" para descobrir quem do
    // controle TERIA recebido; o controle nunca recebe o convite de verdade.
    const r6 = verificarElegibilidade({
      agora: momento,
      grupo: "teste",
      statusPedidoAtual: "confirmado",
      datasPedidos: datas,
      distanciaKm: distanciaKm(c, r),
      campanha: { ...campanha, status: "ativa" },
      ultimoConviteEm: ultimo ? new Date(ultimo).toISOString() : null,
      convitesHojeDoRestaurante: convitesNoDia.get(chaveDia) ?? 0,
    });
    if (!r6.elegivel) continue;

    jaElegivel.add(k);
    ultimoConvite.set(c.id, momento.getTime());
    convitesNoDia.set(chaveDia, (convitesNoDia.get(chaveDia) ?? 0) + 1);
    elegiveis.push({ customer_id: c.id, campaign_id: campanha.id, restaurant_id: r.id, grupo: c.grupo, criado_em: p.criado_em, simulado: true });
    const fimJanela = Math.min(agora, momento.getTime() + REGRAS.resultados.janelaVisitaDias * DIA_MS);

    // Visita espontânea: nos dois grupos, na mesma taxa. Cada grupo recebe o número
    // esperado de visitas (soma em conjunto, como no delivery); o sorteio decide quando.
    espontaneas[c.grupo] += cfg.taxaEspontanea;
    if (espontaneas[c.grupo] >= 1) {
      espontaneas[c.grupo] -= 1;
      novoCheckin(c.id, r.id, momentoQualquer(momento.getTime() + DIA_MS, fimJanela + 1), null);
    }

    // Delivery depois do convite (guarda-corpo). Os pedidos do seed depois desse momento
    // saem da conta e o simulador gera outros, no ritmo do próprio cliente nas 4 semanas
    // anteriores. O grupo de teste recebe o efeito configurado. A soma é feita em conjunto
    // por grupo (sem sorteio por cliente), para a visão geral mostrar o efeito configurado e
    // não o ruído de um grupo de controle pequeno. Por restaurante sobra o arredondamento.
    const daqui = pedidosOrdenados.filter((x) => x.customer_id === c.id && x.restaurant_id === r.id);
    const antes = daqui.filter((x) => t(x.criado_em) >= momento.getTime() - 28 * DIA_MS && t(x.criado_em) < momento.getTime()).length;
    for (const x of daqui) if (t(x.criado_em) > momento.getTime()) pedidosRemovidos.push(x.id);
    const fator = c.grupo === "teste" ? 1 + cfg.efeitoDelivery : 1;
    const chaveAcc = c.grupo;
    let acc = (acumulado.get(chaveAcc) ?? 0.5) + (antes / 28) * ((agora - momento.getTime()) / DIA_MS) * fator;
    for (; acc >= 1; acc -= 1) {
      let quando = momentoQualquer(Math.min(momento.getTime() + DIA_MS, agora), agora);
      if (quando.getTime() <= momento.getTime() || quando.getTime() > agora)
        quando = new Date(momento.getTime() + s.numero() * (agora - momento.getTime()));
      pedidosNovos.push({ ...p, id: idTempo("ped", ++nPedido), criado_em: quando.toISOString(), status: "entregue", cupom: 0, simulado: true });
    }
    acumulado.set(chaveAcc, acc);

    if (c.grupo !== "teste") continue;

    // Grupo de teste: convite, aceite, visita no horário ocioso, uso do desconto e retorno.
    const conviteId = idTempo("conv", ++nConvite);
    const texto = textoPadraoConvite(
      { primeiroNome: c.primeiro_nome, pedidosUltimos60Dias: datas.length, distanciaKm: distanciaKm(c, r), dias: campanha.dias, horaInicio: campanha.hora_inicio, horaFim: campanha.hora_fim, desconto: campanha.desconto_reais },
      "pos_pedido",
    );
    const aceitou = s.numero() < cfg.taxaAceite;
    const visita = aceitou && s.numero() < cfg.taxaVisita ? momentoNaJanela(momento.getTime(), campanha) : null;
    const visitou = visita && visita.getTime() <= agora;
    convites.push({
      id: conviteId,
      campaign_id: campanha.id,
      customer_id: c.id,
      delivery_order_id: p.id.startsWith("sim_") ? null : p.id,
      origem: "pos_pedido",
      titulo: texto.titulo,
      texto: texto.texto,
      mostrado_em: p.criado_em,
      aceito_em: aceitou ? new Date(momento.getTime() + s.inteiro(1, 20) * 60000).toISOString() : null,
      expira_em: new Date(new Date(campanha.aprovada_em!).getTime() + campanha.validade_dias * DIA_MS).toISOString(),
      status: visitou ? "usado" : aceitou ? "aceito" : "mostrado",
      simulado: true,
    });
    if (visitou) {
      const chk = novoCheckin(c.id, r.id, visita, conviteId);
      usos.push({
        id: idTempo("uso", ++nUso),
        invite_id: conviteId,
        checkin_id: chk,
        campaign_id: campanha.id,
        customer_id: c.id,
        desconto_reais: campanha.desconto_reais,
        ticket_reais: r.ticket_medio,
        criado_em: visita.toISOString(),
        simulado: true,
      });
      if (s.numero() < cfg.taxaSegundaVisita) {
        const volta = momentoQualquer(visita.getTime() + 5 * DIA_MS, visita.getTime() + 20 * DIA_MS);
        if (volta.getTime() <= agora) novoCheckin(c.id, r.id, volta, null);
      }
    }

  }

  // Um aparelho com 4 contas fazendo check-in no mesmo dia: o 4º é marcado como suspeito (6.5).
  const compartilhado = e.clientes.filter((c) => c.device_id.startsWith("disp_compartilhado"));
  const restSuspeito = e.campanhas[0]?.restaurant_id;
  if (compartilhado.length > REGRAS.checkin.contasPorAparelhoPorDia && restSuspeito) {
    const { data } = momentoLocal(new Date(agora - 3 * DIA_MS));
    compartilhado.forEach((c, i) =>
      novoCheckin(c.id, restSuspeito, new Date(instanteLocal(data, 20).getTime() + i * 7 * 60000), null, {
        suspeito: i >= REGRAS.checkin.contasPorAparelhoPorDia,
      }),
    );
  }

  return { elegiveis, convites, checkins, usos, pedidosRemovidos, pedidosNovos };
}
