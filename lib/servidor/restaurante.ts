// Consultas e gravações do lado do restaurante (painel, copiloto, materiais).
// A campanha aprovada por um testador vale só para ele (coluna campaigns.visitante).
import "server-only";
import { REGRAS } from "@/lib/regras/config";
import { validarCampanha, type CampanhaEditavel } from "@/lib/regras/campanha";
import { distanciaKm } from "@/lib/regras/distancia";
import type { Financeiro } from "@/lib/regras/tipos";
import { buscarCardapio, buscarOcupacao, buscarRestaurante, RESTAURANTE_DEMO, type CampanhaCompleta, type Cliente, type Restaurante } from "./dados";
import { db, ou } from "./supabase";

const DIA_MS = 24 * 60 * 60 * 1000;

// Texto dos materiais do salão (7.2), guardado em campaigns.materiais.
export type MateriaisSalao = {
  roteiro_garcom: string;
  recado: string;
  crm: string;
  usou_fallback: boolean;
  versao: string;
  gerado_em: string;
};

export async function restauranteDemo() {
  const r = await buscarRestaurante(RESTAURANTE_DEMO);
  if (!r) throw new Error("Restaurante da demo não encontrado. Os dados de exemplo precisam ser recriados.");
  return r;
}

export const financeiro = (r: Restaurante): Financeiro => ({ ticket_mesa: r.ticket_mesa ?? 0, custo_mesa: r.custo_mesa ?? 0, margem_minima: r.margem_minima });

// O Supabase devolve no máximo 1000 linhas por vez: buscamos em páginas.
// Lê todas as linhas em páginas de 1000. Toda consulta precisa de .order("id"): sem ordem fixa,
// o Postgres pode repetir ou pular linhas entre uma página e outra.
export async function todas<T>(consulta: (de: number, ate: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>, contexto: string) {
  const linhas: T[] = [];
  for (let de = 0; ; de += 1000) {
    const pagina = ou(await consulta(de, de + 999), contexto);
    linhas.push(...pagina);
    if (pagina.length < 1000) return linhas;
  }
}

// Clientes de delivery que a regra 6.2 alcançaria (2+ pedidos em 60 dias, até 3 km),
// separados em primeira visita e volta. Entrada do copiloto. Sem as cópias dos visitantes.
export async function clientesProximos(r: Restaurante, agora: Date) {
  const desde = new Date(agora.getTime() - REGRAS.convite.janelaPedidosDias * DIA_MS).toISOString();
  const [pedidos, clientes, checkins] = await Promise.all([
    todas<{ customer_id: string }>(
      (de, ate) =>
        db().from("delivery_orders").select("customer_id").eq("restaurant_id", r.id).neq("status", "cancelado").gte("criado_em", desde).not("customer_id", "like", "cli_v_%").order("id").range(de, ate),
      "pedidos do restaurante",
    ),
    todas<Cliente>((de, ate) => db().from("customers").select("*").not("id", "like", "cli_v_%").order("id").range(de, ate), "clientes"),
    todas<{ customer_id: string }>((de, ate) => db().from("checkins").select("customer_id").eq("restaurant_id", r.id).not("customer_id", "like", "cli_v_%").order("id").range(de, ate), "check-ins"),
  ]);
  const porCliente = new Map<string, number>();
  for (const p of pedidos) porCliente.set(p.customer_id, (porCliente.get(p.customer_id) ?? 0) + 1);
  const jaVieram = new Set(checkins.map((c) => c.customer_id));
  const alcance = clientes.filter((c) => (porCliente.get(c.id) ?? 0) >= REGRAS.convite.pedidosMinimos && distanciaKm(c, r) <= REGRAS.convite.distanciaMaximaKm);
  return {
    primeiraVisita: alcance.filter((c) => !jaVieram.has(c.id)).length,
    volta: alcance.filter((c) => jaVieram.has(c.id)).length,
  };
}

// Aprova a campanha: confere tudo de novo no servidor, pausa a campanha anterior DESTE
// visitante (a da casa continua para os outros) e grava a nova como ativa.
export async function aprovarCampanha(c: CampanhaEditavel, explicacaoIa: string | null, visitante: string | null, agora: Date) {
  const r = await restauranteDemo();
  const [ocupacoes, cardapio] = await Promise.all([buscarOcupacao(r.id), buscarCardapio(r.id)]);
  const validacao = validarCampanha(c, ocupacoes, cardapio, financeiro(r));
  if (!validacao.ok) return { ok: false as const, verificacoes: validacao.verificacoes };

  if (visitante) {
    ou(await db().from("campaigns").update({ status: "pausada" }).eq("restaurant_id", r.id).eq("visitante", visitante).eq("status", "ativa").select("id"), "pausar campanha anterior");
  }
  const nova = ou(
    await db()
      .from("campaigns")
      .insert({ ...c, restaurant_id: r.id, status: "ativa", visitante, explicacao_ia: explicacaoIa, aprovada_em: agora.toISOString() })
      .select("*")
      .single(),
    "gravar campanha",
  ) as CampanhaCompleta;
  return { ok: true as const, campanha: nova };
}

export async function salvarMateriais(campanhaId: string, materiais: MateriaisSalao) {
  ou(await db().from("campaigns").update({ materiais }).eq("id", campanhaId).select("id"), "salvar materiais");
}

export function lerMateriais(c: CampanhaCompleta | null): MateriaisSalao | null {
  const m = c?.materiais as Partial<MateriaisSalao> | null | undefined;
  return m && m.roteiro_garcom && m.recado && m.crm ? (m as MateriaisSalao) : null;
}

// Indicadores rápidos do painel: últimos 7 dias, todos os testadores juntos.
export async function numerosDaSemana(r: Restaurante, agora: Date) {
  const desde = new Date(agora.getTime() - 7 * DIA_MS).toISOString();
  const ate = agora.toISOString();
  const [convites, checkins, usos] = await Promise.all([
    ou(
      await db().from("invites").select("status, campaigns!inner(restaurant_id)", { count: "exact", head: false }).eq("campaigns.restaurant_id", r.id).gte("mostrado_em", desde).lte("mostrado_em", ate),
      "convites da semana",
    ) as { status: string }[],
    ou(
      await db().from("checkins").select("id, em_horario_ocioso, suspeito").eq("restaurant_id", r.id).gte("criado_em", desde).lte("criado_em", ate),
      "check-ins da semana",
    ) as { id: string; em_horario_ocioso: boolean; suspeito: boolean }[],
    ou(await db().from("benefit_uses").select("tipo").eq("restaurant_id", r.id).gte("usado_em", desde).lte("usado_em", ate), "usos da semana") as { tipo: string }[],
  ]);
  return {
    convites: convites.length,
    salvos: convites.filter((c) => c.status !== "mostrado").length,
    checkins: checkins.length,
    ociosos: checkins.filter((c) => c.em_horario_ocioso).length,
    suspeitos: checkins.filter((c) => c.suspeito).length,
    beneficios: usos.length,
  };
}

// Prato principal mais pedido no delivery nos últimos 60 dias (entrada do copiloto):
// é o que o cliente já conhece, então é o melhor candidato ao 2 por 1.
export async function pratoMaisPedido(r: Restaurante, agora: Date) {
  const desde = new Date(agora.getTime() - REGRAS.convite.janelaPedidosDias * DIA_MS).toISOString();
  const [pedidos, cardapio] = await Promise.all([
    todas<{ itens: { menu_item_id: string; quantidade: number }[] }>(
      (de, ate) => db().from("delivery_orders").select("itens").eq("restaurant_id", r.id).neq("status", "cancelado").gte("criado_em", desde).not("customer_id", "like", "cli_v_%").order("id").range(de, ate),
      "itens pedidos",
    ),
    buscarCardapio(r.id),
  ]);
  const pratos = new Set(cardapio.filter((i) => i.categoria === "prato" && i.preco_salao !== null).map((i) => i.id));
  const conta = new Map<string, number>();
  for (const p of pedidos) for (const i of p.itens ?? []) if (pratos.has(i.menu_item_id)) conta.set(i.menu_item_id, (conta.get(i.menu_item_id) ?? 0) + i.quantidade);
  return [...conta.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

