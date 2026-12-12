// Consultas ao banco usadas pelas telas. Só roda no servidor.
import "server-only";
import { fimDaValidade, instanteLocal, momentoLocal } from "@/lib/regras/horario";
import type { Campanha, Ocupacao } from "@/lib/regras/tipos";
import { db, ou } from "./supabase";

// Persona da demo: o cliente é sempre o Lucas (não há login no protótipo).
export const CLIENTE_DEMO = "cli_lucas";
export const RESTAURANTE_DEMO = "rest_forno_da_vila";

export type Item = { nome: string; preco: number; quantidade: number };
export type Restaurante = {
  id: string;
  nome: string;
  categoria: string;
  endereco: string;
  latitude: number;
  longitude: number;
  tem_salao: boolean;
  lugares: number;
  ticket_medio: number;
  custo_medio: number;
  margem_minima: number;
  taxa_entrega: number;
  cardapio: { nome: string; preco: number }[];
};
export type Cliente = { id: string; primeiro_nome: string; latitude: number; longitude: number; grupo: "teste" | "controle"; device_id: string };
export type Pedido = {
  id: string;
  customer_id: string;
  restaurant_id: string;
  criado_em: string;
  status: "confirmado" | "entregue" | "cancelado";
  subtotal: number;
  taxa_entrega: number;
  taxa_servico: number;
  cupom: number;
  itens: Item[];
};
export type Convite = {
  id: string;
  campaign_id: string;
  customer_id: string;
  delivery_order_id: string | null;
  origem: "pos_pedido" | "qr_mesa";
  titulo: string;
  texto: string;
  mostrado_em: string;
  aceito_em: string | null;
  expira_em: string;
  status: "mostrado" | "aceito" | "usado" | "expirado" | "recusado";
};
export type Mesa = { id: string; restaurant_id: string; numero: number };

// O PostgREST devolve numeric como número ou texto, conforme o caso. Normalizamos aqui.
const num = (v: unknown) => Number(v);
function normalizarRestaurante(r: Restaurante): Restaurante {
  return { ...r, ticket_medio: num(r.ticket_medio), custo_medio: num(r.custo_medio), margem_minima: num(r.margem_minima), taxa_entrega: num(r.taxa_entrega) };
}
function normalizarPedido(p: Pedido): Pedido {
  return { ...p, subtotal: num(p.subtotal), taxa_entrega: num(p.taxa_entrega), taxa_servico: num(p.taxa_servico), cupom: num(p.cupom) };
}
function normalizarCampanha(c: Campanha): Campanha {
  return { ...c, desconto_reais: num(c.desconto_reais), desconto_maximo: num(c.desconto_maximo) };
}

// Começo e fim do dia de hoje (fuso de São Paulo).
export function limitesDoDia(agora: Date) {
  const inicio = instanteLocal(momentoLocal(agora).data, 0);
  return { inicio: inicio.toISOString(), fim: new Date(inicio.getTime() + 24 * 60 * 60 * 1000).toISOString() };
}

export async function buscarCliente(id: string) {
  return ou(await db().from("customers").select("*").eq("id", id).maybeSingle(), "cliente") as Cliente | null;
}

export async function buscarRestaurante(id: string) {
  const r = ou(await db().from("restaurants").select("*").eq("id", id).maybeSingle(), "restaurante") as Restaurante | null;
  return r && normalizarRestaurante(r);
}

export async function buscarMesa(id: string) {
  return ou(await db().from("tables").select("*").eq("id", id).maybeSingle(), "mesa") as Mesa | null;
}

export async function buscarOcupacao(restauranteId: string) {
  const linhas = ou(await db().from("occupancy").select("dia_semana, hora, ocupacao_media").eq("restaurant_id", restauranteId), "ocupação") as Ocupacao[];
  return linhas.map((o) => ({ ...o, ocupacao_media: num(o.ocupacao_media) }));
}

export async function buscarPedido(id: string) {
  const p = ou(await db().from("delivery_orders").select("*").eq("id", id).maybeSingle(), "pedido") as Pedido | null;
  return p && normalizarPedido(p);
}

export async function ultimoPedido(clienteId: string, restauranteId: string) {
  const p = ou(
    await db().from("delivery_orders").select("*").eq("customer_id", clienteId).eq("restaurant_id", restauranteId).order("criado_em", { ascending: false }).limit(1).maybeSingle(),
    "último pedido",
  ) as Pedido | null;
  return p && normalizarPedido(p);
}

// Datas dos pedidos do cliente neste restaurante, a partir de uma data.
export async function datasDosPedidos(clienteId: string, restauranteId: string, desde: Date, ate: Date) {
  const linhas = ou(
    await db()
      .from("delivery_orders")
      .select("criado_em")
      .eq("customer_id", clienteId)
      .eq("restaurant_id", restauranteId)
      .neq("status", "cancelado")
      .gte("criado_em", desde.toISOString())
      .lte("criado_em", ate.toISOString()),
    "datas dos pedidos",
  ) as { criado_em: string }[];
  return linhas.map((l) => l.criado_em);
}

export async function buscarCampanha(id: string) {
  const c = ou(await db().from("campaigns").select("*").eq("id", id).maybeSingle(), "campanha") as Campanha | null;
  return c && normalizarCampanha(c);
}

// Campanha ativa e dentro da validade do restaurante (a aprovada mais recente).
export async function campanhaAtiva(restauranteId: string, agora: Date) {
  const lista = ou(
    await db().from("campaigns").select("*").eq("restaurant_id", restauranteId).eq("status", "ativa").order("aprovada_em", { ascending: false }),
    "campanha ativa",
  ) as Campanha[];
  const vigente = lista.map(normalizarCampanha).find((c) => {
    const fim = fimDaValidade(c);
    return fim && fim > agora;
  });
  return vigente ?? null;
}

export async function ultimoConviteEm(clienteId: string, ate: Date) {
  const c = ou(
    await db().from("invites").select("mostrado_em").eq("customer_id", clienteId).lte("mostrado_em", ate.toISOString()).order("mostrado_em", { ascending: false }).limit(1).maybeSingle(),
    "último convite",
  ) as { mostrado_em: string } | null;
  return c?.mostrado_em ?? null;
}

export async function convitesHoje(campanhaId: string, agora: Date) {
  const { inicio, fim } = limitesDoDia(agora);
  const r = await db().from("invites").select("id", { count: "exact", head: true }).eq("campaign_id", campanhaId).gte("mostrado_em", inicio).lt("mostrado_em", fim);
  if (r.error) throw new Error(`convites de hoje: ${r.error.message}`);
  return r.count ?? 0;
}

export async function buscarConvite(id: string) {
  return ou(await db().from("invites").select("*").eq("id", id).maybeSingle(), "convite") as Convite | null;
}

export async function conviteDoPedido(pedidoId: string) {
  return ou(await db().from("invites").select("*").eq("delivery_order_id", pedidoId).maybeSingle(), "convite do pedido") as Convite | null;
}

export async function convitesDoCliente(clienteId: string) {
  return ou(await db().from("invites").select("*").eq("customer_id", clienteId).order("mostrado_em", { ascending: false }), "convites do cliente") as Convite[];
}

// Convite que o cliente pode usar neste restaurante agora: mostrado ou aceito, ainda não vencido.
export async function conviteUsavel(clienteId: string, restauranteId: string, agora: Date) {
  const lista = ou(
    await db()
      .from("invites")
      .select("*, campaigns!inner(restaurant_id)")
      .eq("customer_id", clienteId)
      .eq("campaigns.restaurant_id", restauranteId)
      .in("status", ["mostrado", "aceito"])
      .gt("expira_em", agora.toISOString())
      .order("mostrado_em", { ascending: false })
      .limit(1),
    "convite usável",
  ) as (Convite & { campaigns: unknown })[];
  if (!lista[0]) return null;
  const { campaigns: _c, ...convite } = lista[0];
  void _c;
  return convite as Convite;
}

export async function jaUsouNaCampanha(clienteId: string, campanhaId: string) {
  const r = await db().from("redemptions").select("id", { count: "exact", head: true }).eq("customer_id", clienteId).eq("campaign_id", campanhaId);
  if (r.error) throw new Error(`uso na campanha: ${r.error.message}`);
  return (r.count ?? 0) > 0;
}

export async function usosHoje(campanhaId: string, agora: Date) {
  const { inicio, fim } = limitesDoDia(agora);
  const r = await db().from("redemptions").select("id", { count: "exact", head: true }).eq("campaign_id", campanhaId).gte("criado_em", inicio).lt("criado_em", fim);
  if (r.error) throw new Error(`usos de hoje: ${r.error.message}`);
  return r.count ?? 0;
}

// Contas diferentes que fizeram check-in neste aparelho hoje.
export async function contasNoAparelhoHoje(deviceId: string, agora: Date) {
  const { inicio, fim } = limitesDoDia(agora);
  const linhas = ou(
    await db().from("checkins").select("customer_id").eq("device_id", deviceId).gte("criado_em", inicio).lt("criado_em", fim),
    "check-ins do aparelho",
  ) as { customer_id: string }[];
  return new Set(linhas.map((l) => l.customer_id));
}
