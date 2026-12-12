// Simulador de 4 semanas, reset dos dados e leitura do painel de resultados (Etapa 6).
import "server-only";
import { diagnosticoPadrao } from "@/lib/ia/diagnostico";
import { REGRAS } from "@/lib/regras/config";
import { calcularResultados } from "@/lib/regras/resultados";
import type { Campanha, Ocupacao } from "@/lib/regras/tipos";
import { simular } from "@/lib/simulador/simular";
import { gerarDados } from "@/scripts/seed/dados";
import { campanhaAtiva, CLIENTE_DEMO, type Restaurante } from "./dados";
import { PREFIXO_VISITANTE } from "./visitante";
import { todas } from "./restaurante";
import { db, ou } from "./supabase";

const DIA_MS = 24 * 60 * 60 * 1000;
const n = (v: unknown) => Number(v);

async function inserir(tabela: string, linhas: object[], lote = 500) {
  for (let i = 0; i < linhas.length; i += lote) ou(await db().from(tabela).insert(linhas.slice(i, i + lote)), `inserir ${tabela}`);
}

// Apaga só o que o simulador criou. Os dados do seed e da demo ao vivo ficam.
export async function limparSimulacao() {
  ou(await db().from("checkins").delete().eq("simulado", true), "limpar check-ins simulados");
  ou(await db().from("campaigns").delete().eq("simulado", true), "limpar campanhas simuladas"); // leva convites, usos e elegíveis junto
  ou(await db().from("delivery_orders").delete().eq("simulado", true), "limpar pedidos simulados");
  ou(await db().from("delivery_orders").update({ removido_simulacao: false }).eq("removido_simulacao", true), "devolver pedidos");
}

export async function simularQuatroSemanas(agora: Date) {
  await limparSimulacao();
  const cfg = REGRAS.simulador;
  const inicio = new Date(agora.getTime() - cfg.semanas * 7 * DIA_MS);
  const desde = new Date(inicio.getTime() - (REGRAS.convite.janelaPedidosDias + 1) * DIA_MS);

  const [restaurantes, mesas, ocupacoes, clientes, pedidos] = await Promise.all([
    todas<Restaurante>((de, ate) => db().from("restaurants").select("*").eq("tem_salao", true).range(de, ate), "restaurantes"),
    todas<{ id: string; restaurant_id: string }>((de, ate) => db().from("tables").select("id, restaurant_id").range(de, ate), "mesas"),
    todas<Ocupacao & { restaurant_id: string }>((de, ate) => db().from("occupancy").select("restaurant_id, dia_semana, hora, ocupacao_media").range(de, ate), "ocupação"),
    todas<{ id: string; primeiro_nome: string; latitude: number; longitude: number; grupo: "teste" | "controle"; device_id: string }>(
      (de, ate) => db().from("customers").select("id, primeiro_nome, latitude, longitude, grupo, device_id").neq("id", CLIENTE_DEMO).not("id", "like", `${PREFIXO_VISITANTE}%`).range(de, ate),
      "clientes",
    ),
    todas<{ id: string; customer_id: string; restaurant_id: string; criado_em: string; subtotal: number; taxa_entrega: number; taxa_servico: number; itens: unknown }>(
      (de, ate) =>
        db()
          .from("delivery_orders")
          .select("id, customer_id, restaurant_id, criado_em, subtotal, taxa_entrega, taxa_servico, itens")
          .neq("customer_id", CLIENTE_DEMO)
          .not("customer_id", "like", `${PREFIXO_VISITANTE}%`)
          .neq("status", "cancelado")
          .gte("criado_em", desde.toISOString())
          .lte("criado_em", agora.toISOString())
          .order("criado_em")
          .range(de, ate),
      "pedidos",
    ),
  ]);
  const ocup = ocupacoes.map((o) => ({ ...o, ocupacao_media: n(o.ocupacao_media) }));

  // Uma campanha simulada por restaurante com salão. A Forno da Vila copia a campanha
  // que está no ar; os outros usam a mesma regra do diagnóstico padrão do copiloto.
  const campanhas: Campanha[] = [];
  for (const bruto of restaurantes) {
    const r = { ...bruto, ticket_medio: n(bruto.ticket_medio), custo_medio: n(bruto.custo_medio), margem_minima: n(bruto.margem_minima) };
    const real = await campanhaAtiva(r.id, agora);
    const sugestao = real ?? diagnosticoPadrao(r, ocup.filter((o) => o.restaurant_id === r.id), cfg.descontoMaximoPadrao).campanha;
    if (!sugestao || !sugestao.dias.length) continue;
    campanhas.push({
      id: `sim_camp_${r.id}`,
      restaurant_id: r.id,
      status: "pausada", // fica fora da demo ao vivo; o simulador trata como ativa no período
      dias: sugestao.dias,
      hora_inicio: sugestao.hora_inicio,
      hora_fim: sugestao.hora_fim,
      desconto_reais: n(sugestao.desconto_reais),
      desconto_maximo: real ? n(real.desconto_maximo) : cfg.descontoMaximoPadrao,
      validade_dias: cfg.semanas * 7 + 7,
      limite_diario: sugestao.limite_diario,
      teto_diario_usos: real?.teto_diario_usos ?? sugestao.limite_diario,
      aprovada_em: new Date(inicio.getTime() - 60 * 60 * 1000).toISOString(),
    });
  }

  const r = simular({
    agora,
    restaurantes: restaurantes.map((x) => ({ id: x.id, latitude: x.latitude, longitude: x.longitude, ticket_medio: n(x.ticket_medio) })),
    mesas,
    ocupacoes: ocup,
    clientes,
    pedidos: pedidos.map((p) => ({ ...p, subtotal: n(p.subtotal), taxa_entrega: n(p.taxa_entrega), taxa_servico: n(p.taxa_servico) })),
    campanhas,
  });

  await inserir("campaigns", campanhas.map((c) => ({ ...c, simulado: true, explicacao_ia: "Campanha criada pelo simulador." })));
  await inserir("elegiveis", r.elegiveis);
  await inserir("invites", r.convites);
  await inserir("checkins", r.checkins);
  await inserir("redemptions", r.usos);
  await inserir("delivery_orders", r.pedidosNovos);
  for (let i = 0; i < r.pedidosRemovidos.length; i += 200)
    ou(await db().from("delivery_orders").update({ removido_simulacao: true }).in("id", r.pedidosRemovidos.slice(i, i + 200)), "marcar pedidos removidos");

  return {
    campanhas: campanhas.length,
    elegiveis: r.elegiveis.length,
    convites: r.convites.length,
    checkins: r.checkins.length,
    usos: r.usos.length,
  };
}

// "Resetar dados": o mesmo que npm run seed, chamado pelo modo demo.
export async function resetarDados() {
  const dados = gerarDados(new Date());
  ou(await db().rpc("limpar_dados"), "limpar dados");
  await inserir("restaurants", dados.restaurantes);
  await inserir("tables", dados.mesas);
  await inserir("occupancy", dados.ocupacao);
  await inserir("customers", dados.clientes);
  await inserir("delivery_orders", dados.pedidos);
  await inserir("campaigns", dados.campanhas);
}

// Lê o banco e calcula o painel (seção 10). Sem restauranteId: visão iFood.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Linha = Record<string, any>;
export async function carregarResultados(agora: Date, restauranteId?: string) {
  const dias = REGRAS.simulador.semanas * 7;
  const desde = new Date(agora.getTime() - (dias + 30) * DIA_MS).toISOString();
  const doRest = (q: any) => (restauranteId ? q.eq("restaurant_id", restauranteId) : q);
  const ler = (tabela: string, colunas: string, campoData: string, de0 = desde, porRest = true, extra = (q: any) => q) =>
    todas<Linha>((de, ate) => extra((porRest ? doRest : (q: any) => q)(db().from(tabela).select(colunas)).gte(campoData, de0)).range(de, ate), tabela);

  const [elegiveis, convites, checkins, usos, pedidos, campanhas, comSalao, suspeitos] = await Promise.all([
    ler("elegiveis", "customer_id, restaurant_id, grupo, criado_em, simulado", "criado_em"),
    ler("invites", "id, customer_id, campaign_id, mostrado_em, aceito_em, simulado", "mostrado_em", desde, false),
    ler("checkins", "customer_id, restaurant_id, criado_em, em_horario_ocioso, simulado", "criado_em"),
    ler("redemptions", "invite_id, campaign_id, desconto_reais, criado_em, simulado", "criado_em", desde, false),
    ler("delivery_orders", "customer_id, restaurant_id, criado_em", "criado_em", new Date(agora.getTime() - (dias + 60) * DIA_MS).toISOString(), true, (q) =>
      q.eq("removido_simulacao", false).neq("status", "cancelado"),
    ),
    todas<Linha>((de, ate) => db().from("campaigns").select("id, restaurant_id, aprovada_em").range(de, ate), "campanhas"),
    db().from("restaurants").select("id", { count: "exact", head: true }).eq("tem_salao", true),
    doRest(db().from("checkins").select("id, criado_em, device_id, simulado, customers(primeiro_nome), restaurants(nome)"))
      .eq("suspeito", true)
      .gte("criado_em", desde)
      .order("criado_em", { ascending: false })
      .limit(20),
  ]);
  // As cópias do Lucas de cada avaliador (lib/servidor/visitante.ts) ficam fora do painel.
  const deVisitante = (l: Linha) => String(l.customer_id ?? "").startsWith(PREFIXO_VISITANTE);
  const convitesDeVisitante = new Set(convites.filter(deVisitante).map((c) => c.id));
  const sem = (linhas: Linha[]) => linhas.filter((l) => !deVisitante(l) && !convitesDeVisitante.has(l.invite_id));
  const restDaCampanha = new Map(campanhas.map((c) => [c.id as string, c.restaurant_id as string]));

  const resultados = calcularResultados({
    agora,
    dias,
    restauranteId,
    restaurantesComSalao: comSalao.count ?? 0,
    elegiveis: sem(elegiveis) as never,
    convites: sem(convites).map((c) => ({ ...c, restaurant_id: restDaCampanha.get(c.campaign_id) ?? "" })) as never,
    checkins: sem(checkins) as never,
    usos: sem(usos).map((u) => ({ ...u, desconto_reais: n(u.desconto_reais), restaurant_id: restDaCampanha.get(u.campaign_id) ?? "" })) as never,
    pedidos: sem(pedidos) as never,
    campanhas: campanhas.filter((c) => c.aprovada_em) as never,
  });
  const listaSuspeitos = ou(suspeitos, "suspeitos") as {
    id: string;
    criado_em: string;
    device_id: string;
    simulado: boolean;
    customers: { primeiro_nome: string } | null;
    restaurants: { nome: string } | null;
  }[];
  return { ...resultados, suspeitos: listaSuspeitos, dias };
}
