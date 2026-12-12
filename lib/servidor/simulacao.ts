// "Simular 4 semanas", "Resetar dados" e a leitura do painel de Resultados (8.3 e seção 10).
// A simulação vale para todos os visitantes: é a mesma base fictícia de 600 clientes.
// As cópias dos clientes dos cenários (uma por visitante) e os próprios clientes dos
// cenários ficam fora: eles são da demo ao vivo, não da medição.
import "server-only";
import { REGRAS } from "@/lib/regras/config";
import { calcularResultados } from "@/lib/regras/resultados";
import type { Campanha } from "@/lib/regras/tipos";
import { simular, type EntradaSimulacao } from "@/lib/simulador/simular";
import { gerarDados } from "@/scripts/seed/dados";
import { campanhaAtiva, RESTAURANTE_DEMO } from "./dados";
import { todas } from "./restaurante";
import { db, ou } from "./supabase";
import { PREFIXO_VISITANTE } from "./visitante";

const DIA_MS = 24 * 60 * 60 * 1000;
const n = (v: unknown) => Number(v);
const ID_CAMPANHA_SIMULADA = `sim_camp_${RESTAURANTE_DEMO}`;

async function inserir(tabela: string, linhas: object[], lote = 500) {
  for (let i = 0; i < linhas.length; i += lote) ou(await db().from(tabela).insert(linhas.slice(i, i + lote)), `inserir ${tabela}`);
}

// Só a base medida: nem os clientes dos cenários nem as cópias de cada visitante.
const daBase = (id: string) => !id.startsWith(PREFIXO_VISITANTE);

// Apaga só o que o simulador criou. O seed e a demo ao vivo ficam.
export async function limparSimulacao() {
  ou(await db().from("checkins").delete().eq("simulado", true), "limpar check-ins simulados"); // leva selos e usos junto
  ou(await db().from("stamp_cards").delete().eq("simulado", true), "limpar cartelas simuladas");
  ou(await db().from("campaigns").delete().eq("simulado", true), "limpar campanhas simuladas"); // leva convites e elegíveis junto
  ou(await db().from("delivery_orders").delete().eq("simulado", true), "limpar pedidos simulados");
  ou(await db().from("delivery_orders").update({ removido_simulacao: false }).eq("removido_simulacao", true), "devolver pedidos");
}

export async function haSimulacao() {
  const r = await db().from("campaigns").select("id", { count: "exact", head: true }).eq("simulado", true);
  return (r.count ?? 0) > 0;
}

export async function simularQuatroSemanas(agora: Date) {
  await limparSimulacao();
  const cfg = REGRAS.simulador;
  const inicio = new Date(agora.getTime() - cfg.semanas * 7 * DIA_MS);
  const desde = new Date(inicio.getTime() - (REGRAS.convite.janelaPedidosDias + 1) * DIA_MS).toISOString();

  // A campanha da casa da Nonna Rosa, copiada para o período simulado. Ela fica pausada,
  // então nunca aparece na demo ao vivo; o simulador a trata como ativa nas 4 semanas.
  const casa = await campanhaAtiva(RESTAURANTE_DEMO);
  if (!casa) throw new Error("A Nonna Rosa está sem campanha no ar. Use “Resetar dados”.");
  const campanha: Campanha = {
    id: ID_CAMPANHA_SIMULADA, restaurant_id: casa.restaurant_id, status: "pausada", dias: casa.dias,
    hora_inicio: casa.hora_inicio, hora_fim: casa.hora_fim, item_2por1: casa.item_2por1,
    dois_por_um_so_no_horario: casa.dois_por_um_so_no_horario, bonus_tipo: casa.bonus_tipo, bonus_item: casa.bonus_item,
    selos_cartela: casa.selos_cartela, premio_item: casa.premio_item, limite_diario: casa.limite_diario, teto_diario: casa.teto_diario,
    aprovada_em: new Date(inicio.getTime() - 60 * 60 * 1000).toISOString(),
  };

  const [restaurantes, cardapio, clientes, pedidos, checkins, cartelas, selos, usos] = await Promise.all([
    todas<EntradaSimulacao["restaurantes"][number]>((de, ate) => db().from("restaurants").select("id, latitude, longitude, participa_comer_fora").eq("tem_salao", true).order("id").range(de, ate), "restaurantes"),
    todas<{ id: string; nome: string }>((de, ate) => db().from("menu_items").select("id, nome").order("id").range(de, ate), "cardápio"),
    todas<EntradaSimulacao["clientes"][number] & { cenario: string | null }>(
      (de, ate) => db().from("customers").select("id, primeiro_nome, latitude, longitude, grupo, device_id, cenario").is("cenario", null).not("id", "like", `${PREFIXO_VISITANTE}%`).order("id").range(de, ate),
      "clientes",
    ),
    todas<EntradaSimulacao["pedidos"][number]>(
      (de, ate) =>
        db().from("delivery_orders").select("id, customer_id, restaurant_id, criado_em, subtotal, taxa_entrega, taxa_servico, itens")
          .neq("status", "cancelado").gte("criado_em", desde).lte("criado_em", agora.toISOString()).order("criado_em").order("id").range(de, ate),
      "pedidos",
    ),
    todas<{ customer_id: string; restaurant_id: string; criado_em: string }>((de, ate) => db().from("checkins").select("customer_id, restaurant_id, criado_em").order("id").range(de, ate), "check-ins"),
    todas<EntradaSimulacao["historico"]["cartelas"][number]>(
      (de, ate) => db().from("stamp_cards").select("id, customer_id, restaurant_id, selos_necessarios, premio_item, criado_em, valida_ate, concluida_em").order("id").range(de, ate),
      "cartelas",
    ),
    todas<{ stamp_card_id: string; quantidade: number; criado_em: string }>((de, ate) => db().from("stamps").select("stamp_card_id, quantidade, criado_em").order("id").range(de, ate), "selos"),
    todas<{ customer_id: string; restaurant_id: string; tipo: string }>((de, ate) => db().from("benefit_uses").select("customer_id, restaurant_id, tipo").order("id").range(de, ate), "usos"),
  ]);
  const naBase = new Set(clientes.map((c) => c.id));
  const doCliente = <T extends { customer_id: string }>(l: T[]) => l.filter((x) => naBase.has(x.customer_id));

  const r = simular({
    agora,
    restaurantes,
    cardapio,
    clientes,
    pedidos: doCliente(pedidos).map((p) => ({ ...p, subtotal: n(p.subtotal), taxa_entrega: n(p.taxa_entrega), taxa_servico: n(p.taxa_servico) })),
    campanhas: [campanha],
    historico: { checkins: doCliente(checkins), cartelas: doCliente(cartelas), selos, usos: doCliente(usos) },
  });

  // Uma cartela antiga que fechar na simulação não é marcada como concluída no banco:
  // o selo simulado some na limpeza e a cartela volta a ficar como estava.
  await inserir("campaigns", [{ ...campanha, visitante: null, simulado: true, explicacao_ia: "Cópia da campanha da casa, criada pelo simulador." }]);
  await inserir("elegiveis", r.elegiveis);
  await inserir("invites", r.convites);
  await inserir("checkins", r.checkins);
  await inserir("stamp_cards", r.cartelas);
  await inserir("stamps", r.selos);
  await inserir("benefit_uses", r.usos);
  await inserir("delivery_orders", r.pedidosNovos);
  for (let i = 0; i < r.pedidosRemovidos.length; i += 200)
    ou(await db().from("delivery_orders").update({ removido_simulacao: true }).in("id", r.pedidosRemovidos.slice(i, i + 200)), "marcar pedidos removidos");

  return { elegiveis: r.elegiveis.length, convites: r.convites.length, checkins: r.checkins.length, usos: r.usos.length };
}

// "Resetar dados": o mesmo que npm run seed. Apaga também as cópias dos visitantes.
export async function resetarDados() {
  const d = gerarDados(new Date());
  ou(await db().rpc("limpar_dados"), "limpar dados");
  await inserir("restaurants", d.restaurantes);
  await inserir("menu_items", d.cardapio);
  await inserir("tables", d.mesas);
  await inserir("occupancy", d.ocupacao);
  await inserir("customers", d.clientes);
  await inserir("delivery_orders", d.pedidos);
  await inserir("campaigns", d.campanhas);
  await inserir("checkins", d.checkins);
  await inserir("stamp_cards", d.cartelas);
  await inserir("stamps", d.selos);
  await inserir("benefit_uses", d.usos);
}

export type Suspeito = { id: string; criado_em: string; device_id: string; simulado: boolean; customers: { primeiro_nome: string } | null };

// Lê o banco e calcula o painel (seção 10) para um restaurante.
export async function carregarResultados(agora: Date, restauranteId: string) {
  const dias = REGRAS.simulador.semanas * 7;
  const desde = new Date(agora.getTime() - (dias + 30) * DIA_MS).toISOString();
  const desdePedidos = new Date(agora.getTime() - (dias + 60) * DIA_MS).toISOString();

  const [elegiveis, convites, checkins, usos, pedidos, campanhas, comSalao, suspeitos, cardapio] = await Promise.all([
    todas<{ customer_id: string; restaurant_id: string; grupo: "teste" | "controle"; tipo: "primeira_visita" | "volta"; criado_em: string; simulado: boolean }>(
      (de, ate) => db().from("elegiveis").select("customer_id, restaurant_id, grupo, tipo, criado_em, simulado").eq("restaurant_id", restauranteId).gte("criado_em", desde).order("id").range(de, ate),
      "elegíveis",
    ),
    todas<{ customer_id: string; mostrado_em: string; salvo_em: string | null; simulado: boolean; campaigns: { restaurant_id: string } | null }>(
      (de, ate) => db().from("invites").select("customer_id, mostrado_em, salvo_em, simulado, campaigns!inner(restaurant_id)").eq("campaigns.restaurant_id", restauranteId).gte("mostrado_em", desde).order("id").range(de, ate) as never, // sem tipos gerados, o join vem como lista
      "convites",
    ),
    todas<{ customer_id: string; restaurant_id: string; criado_em: string; em_horario_ocioso: boolean; simulado: boolean }>(
      (de, ate) => db().from("checkins").select("customer_id, restaurant_id, criado_em, em_horario_ocioso, simulado").eq("restaurant_id", restauranteId).gte("criado_em", desde).order("id").range(de, ate),
      "check-ins",
    ),
    todas<{ customer_id: string; restaurant_id: string; usado_em: string; tipo: "dois_por_um" | "cortesia" | "premio"; menu_item_id: string; simulado: boolean }>(
      (de, ate) => db().from("benefit_uses").select("customer_id, restaurant_id, usado_em, tipo, menu_item_id, simulado").eq("restaurant_id", restauranteId).gte("usado_em", desde).order("id").range(de, ate),
      "usos",
    ),
    todas<{ customer_id: string; restaurant_id: string; criado_em: string }>(
      (de, ate) =>
        db().from("delivery_orders").select("customer_id, restaurant_id, criado_em").eq("restaurant_id", restauranteId)
          .eq("removido_simulacao", false).neq("status", "cancelado").gte("criado_em", desdePedidos).order("id").range(de, ate),
      "pedidos",
    ),
    todas<{ restaurant_id: string; aprovada_em: string | null }>((de, ate) => db().from("campaigns").select("restaurant_id, aprovada_em").not("aprovada_em", "is", null).order("id").range(de, ate), "campanhas"),
    db().from("restaurants").select("id", { count: "exact", head: true }).eq("tem_salao", true).eq("participa_comer_fora", true),
    db().from("checkins").select("id, criado_em, device_id, simulado, customers(primeiro_nome)").eq("restaurant_id", restauranteId).eq("suspeito", true).gte("criado_em", desde).order("criado_em", { ascending: false }).limit(10),
    todas<{ id: string; custo: number }>((de, ate) => db().from("menu_items").select("id, custo").eq("restaurant_id", restauranteId).order("id").range(de, ate), "cardápio"),
  ]);
  const custoDo = new Map(cardapio.map((i) => [i.id, n(i.custo)]));
  const base = <T extends { customer_id: string }>(l: T[]) => l.filter((x) => daBase(x.customer_id));

  const resultados = calcularResultados({
    agora,
    dias,
    restauranteId,
    restaurantesComSalao: comSalao.count ?? 0,
    elegiveis: base(elegiveis),
    convites: base(convites).map((c) => ({ ...c, restaurant_id: c.campaigns?.restaurant_id ?? restauranteId })),
    checkins: base(checkins),
    usos: base(usos).map((u) => ({ ...u, custo: custoDo.get(u.menu_item_id) ?? 0 })),
    pedidos: base(pedidos),
    campanhas,
  });
  return { ...resultados, suspeitos: ou(suspeitos, "suspeitos") as unknown as Suspeito[], dias };
}
export type ResultadosPainel = Awaited<ReturnType<typeof carregarResultados>>;

// Os números que o resumo semanal (7.4) recebe prontos. A IA só pode citar estes.
export function numerosParaResumo(r: ResultadosPainel) {
  const numeros: { rotulo: string; valor: number; formato?: "reais" | "pct" }[] = [
    { rotulo: "Visitas a mais por causa do convite", valor: r.visitasAMais ?? 0 },
    { rotulo: "Variação do delivery de quem recebeu o convite, contra o controle", valor: r.variacaoDelivery ?? 0, formato: "pct" },
    { rotulo: "Clientes que receberam convite de primeira visita", valor: r.teste.clientes },
    { rotulo: "Taxa de primeira visita de quem recebeu o convite", valor: r.teste.taxaVisita ?? 0, formato: "pct" },
    { rotulo: "Taxa de primeira visita do grupo de controle (sem convite)", valor: r.controle.taxaVisita ?? 0, formato: "pct" },
    { rotulo: "Visitas no horário tranquilo", valor: r.eficiencia.taxa ?? 0, formato: "pct" },
    { rotulo: "Clientes que voltaram uma segunda vez", valor: r.segundaVisita.taxa ?? 0, formato: "pct" },
    { rotulo: "Custo dos itens dados (2 por 1, cortesias e prêmios)", valor: r.custoBeneficios, formato: "reais" },
  ];
  if (r.custoPorVisitaAMais !== null) numeros.push({ rotulo: "Custo por visita a mais", valor: r.custoPorVisitaAMais, formato: "reais" });
  if (r.suspeitos.length) numeros.push({ rotulo: "Check-ins suspeitos (mesmo aparelho em várias contas)", valor: r.suspeitos.length });
  return numeros;
}
