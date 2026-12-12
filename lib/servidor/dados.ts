// Consultas ao banco usadas pelas telas do cliente (v2). Só roda no servidor.
// Nada de regra aqui: as decisões são de lib/regras.
import "server-only";
import { instanteLocal, momentoLocal } from "@/lib/regras/horario";
import type { Campanha, ItemCardapio, Verificacao } from "@/lib/regras/tipos";
import { db, ou } from "./supabase";

export const RESTAURANTE_DEMO = "rest_nonna_rosa";
export const MESA_DEMO = "mesa_nonna_rosa_07";
export const TAXA_SERVICO = 0.99;

export type Restaurante = {
  id: string;
  nome: string;
  categoria: string;
  endereco: string;
  latitude: number;
  longitude: number;
  tem_salao: boolean;
  participa_comer_fora: boolean;
  usa_palavra_do_dia: boolean;
  lugares: number;
  ticket_mesa: number | null;
  custo_mesa: number | null;
  margem_minima: number;
  taxa_entrega: number;
  tempo_entrega: string;
  nota: number;
  avaliacoes: number;
  faixa_preco: string;
  abre: number;
  fecha: number;
  raio_gps_m: number;
  foto_capa: string | null;
  logo_sigla: string;
  logo_cor: string;
};
export type ItemMenu = ItemCardapio & { restaurant_id: string; descricao: string; foto: string | null; ordem: number };
export type Cliente = {
  id: string;
  primeiro_nome: string;
  endereco: string;
  latitude: number;
  longitude: number;
  grupo: "teste" | "controle";
  device_id: string;
  cenario: string | null;
};
export type ItemPedido = { menu_item_id: string; nome: string; preco: number; quantidade: number };
export type DecisaoConvite = {
  elegivel: boolean;
  tipo: "primeira_visita" | "volta";
  faltamSelos: number | null;
  verificacoes: Verificacao[];
  proximaJanela: string | null; // AAAA-MM-DD
  texto: "padrao" | null;
};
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
  itens: ItemPedido[];
  decisao_convite: DecisaoConvite | null;
};
export type Convite = {
  id: string;
  campaign_id: string;
  customer_id: string;
  delivery_order_id: string | null;
  tipo: "primeira_visita" | "volta";
  origem: "pos_pedido" | "qr_mesa";
  titulo: string;
  texto: string;
  mostrado_em: string;
  salvo_em: string | null;
  expira_em: string;
  status: "mostrado" | "salvo" | "usado" | "expirado";
  texto_origem: { ia: boolean; versao: string; problemas: string[]; cache?: boolean; faltamSelos?: number | null } | null;
};
export type CampanhaCompleta = Campanha & { explicacao_ia: string | null; materiais: { recado?: string } | null; visitante: string | null };
export type Mesa = { id: string; restaurant_id: string; numero: number };
export type Checkin = {
  id: string;
  customer_id: string;
  restaurant_id: string;
  campaign_id: string | null;
  invite_id: string | null;
  table_id: string | null;
  origem: "qr_mesa" | "botao_app";
  distancia_m: number | null;
  criado_em: string;
  em_horario_ocioso: boolean;
  suspeito: boolean;
  decisao: Record<string, unknown> | null;
};
export type Cartela = {
  id: string;
  customer_id: string;
  restaurant_id: string;
  selos_necessarios: number;
  premio_item: string;
  criado_em: string;
  valida_ate: string;
  concluida_em: string | null;
  selos: number; // soma dos selos da cartela
};
export type UsoBeneficio = { id: string; tipo: "dois_por_um" | "cortesia" | "premio"; menu_item_id: string; usado_em: string; checkin_id: string };

// O PostgREST devolve numeric como texto em alguns casos. Normalizamos aqui.
const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const DIA_MS = 24 * 60 * 60 * 1000;

function normRestaurante(r: Restaurante): Restaurante {
  return {
    ...r,
    ticket_mesa: num(r.ticket_mesa),
    custo_mesa: num(r.custo_mesa),
    margem_minima: Number(r.margem_minima),
    taxa_entrega: Number(r.taxa_entrega),
    nota: Number(r.nota),
  };
}
function normItem(i: ItemMenu): ItemMenu {
  return { ...i, preco_delivery: num(i.preco_delivery), preco_salao: num(i.preco_salao), custo: Number(i.custo) };
}
function normPedido(p: Pedido): Pedido {
  return { ...p, subtotal: Number(p.subtotal), taxa_entrega: Number(p.taxa_entrega), taxa_servico: Number(p.taxa_servico), cupom: Number(p.cupom) };
}

// Começo e fim do dia (fuso de São Paulo) do momento da demo.
export function limitesDoDia(agora: Date) {
  const inicio = instanteLocal(momentoLocal(agora).data, 0);
  return { inicio: inicio.toISOString(), fim: new Date(inicio.getTime() + DIA_MS).toISOString() };
}

export const totalDoPedido = (p: Pick<Pedido, "subtotal" | "taxa_entrega" | "taxa_servico" | "cupom">) =>
  Math.round((p.subtotal + p.taxa_entrega + p.taxa_servico - p.cupom) * 100) / 100;

// ---------- restaurantes, cardápio e mesas ----------

export async function buscarRestaurante(id: string) {
  const r = ou(await db().from("restaurants").select("*").eq("id", id).maybeSingle(), "restaurante") as Restaurante | null;
  return r && normRestaurante(r);
}

export async function listarRestaurantes() {
  const rs = ou(await db().from("restaurants").select("*").order("id"), "restaurantes") as Restaurante[];
  return rs.map(normRestaurante);
}

export async function buscarCardapio(restauranteId: string) {
  const itens = ou(await db().from("menu_items").select("*").eq("restaurant_id", restauranteId).order("ordem"), "cardápio") as ItemMenu[];
  return itens.map(normItem);
}

export async function buscarItem(id: string) {
  const i = ou(await db().from("menu_items").select("*").eq("id", id).maybeSingle(), "item") as ItemMenu | null;
  return i && normItem(i);
}

export async function buscarMesa(id: string) {
  return ou(await db().from("tables").select("*").eq("id", id).maybeSingle(), "mesa") as Mesa | null;
}

export async function buscarOcupacao(restauranteId: string) {
  const linhas = ou(
    await db().from("occupancy").select("dia_semana, hora, ocupacao_media").eq("restaurant_id", restauranteId),
    "ocupação",
  ) as { dia_semana: number; hora: number; ocupacao_media: number }[];
  return linhas.map((o) => ({ ...o, ocupacao_media: Number(o.ocupacao_media) }));
}

// O visitante dono de uma cópia de cliente (cli_v_<visitante>_<cenário>), ou nulo.
export function visitanteDoCliente(clienteId: string) {
  return /^cli_v_([a-z0-9]{16})_/.exec(clienteId)?.[1] ?? null;
}

// Campanha no ar. Se o visitante aprovou a sua própria campanha (copiloto), ela vale só
// para ele; senão vale a campanha da casa (visitante nulo), a mesma para todo mundo.
export async function campanhaAtiva(restauranteId: string, visitante: string | null = null) {
  const base = () => db().from("campaigns").select("*").eq("restaurant_id", restauranteId).eq("status", "ativa").order("aprovada_em", { ascending: false }).limit(1);
  if (visitante) {
    const propria = ou(await base().eq("visitante", visitante).maybeSingle(), "campanha do visitante") as CampanhaCompleta | null;
    if (propria) return propria;
  }
  return ou(await base().is("visitante", null).maybeSingle(), "campanha ativa") as CampanhaCompleta | null;
}

// ---------- clientes e pedidos ----------

export async function buscarCliente(id: string) {
  return ou(await db().from("customers").select("*").eq("id", id).maybeSingle(), "cliente") as Cliente | null;
}

export async function buscarPedido(id: string) {
  const p = ou(await db().from("delivery_orders").select("*").eq("id", id).maybeSingle(), "pedido") as Pedido | null;
  return p && normPedido(p);
}

export async function ultimoPedido(clienteId: string, restauranteId: string) {
  const p = ou(
    await db()
      .from("delivery_orders")
      .select("*")
      .eq("customer_id", clienteId)
      .eq("restaurant_id", restauranteId)
      .neq("status", "cancelado")
      .order("criado_em", { ascending: false })
      .limit(1)
      .maybeSingle(),
    "último pedido",
  ) as Pedido | null;
  return p && normPedido(p);
}

export async function pedidosDoCliente(clienteId: string, restauranteId: string, desde: Date) {
  const ps = ou(
    await db()
      .from("delivery_orders")
      .select("*")
      .eq("customer_id", clienteId)
      .eq("restaurant_id", restauranteId)
      .neq("status", "cancelado")
      .gte("criado_em", desde.toISOString())
      .order("criado_em"),
    "pedidos do cliente",
  ) as Pedido[];
  return ps.map(normPedido);
}

// Item mais pedido pelo cliente neste restaurante (o "pedido de sempre").
export async function itemFavorito(clienteId: string, restauranteId: string) {
  const pedidos = await pedidosDoCliente(clienteId, restauranteId, new Date(0));
  const conta = new Map<string, number>();
  for (const p of pedidos) for (const i of p.itens) conta.set(i.menu_item_id, (conta.get(i.menu_item_id) ?? 0) + i.quantidade);
  return [...conta.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

// Últimas lojas pedidas, da mais recente para a mais antiga.
export async function ultimasLojas(clienteId: string) {
  const ps = ou(
    await db().from("delivery_orders").select("restaurant_id, criado_em").eq("customer_id", clienteId).order("criado_em", { ascending: false }).limit(80),
    "últimas lojas",
  ) as { restaurant_id: string }[];
  return [...new Set(ps.map((p) => p.restaurant_id))];
}

// ---------- convites ----------

export async function buscarConvite(id: string) {
  return ou(await db().from("invites").select("*").eq("id", id).maybeSingle(), "convite") as Convite | null;
}

export async function conviteDoPedido(pedidoId: string) {
  return ou(await db().from("invites").select("*").eq("delivery_order_id", pedidoId).maybeSingle(), "convite do pedido") as Convite | null;
}

export async function ultimoConviteEm(clienteId: string, agora: Date) {
  const c = ou(
    await db()
      .from("invites")
      .select("mostrado_em")
      .eq("customer_id", clienteId)
      .lte("mostrado_em", agora.toISOString())
      .order("mostrado_em", { ascending: false })
      .limit(1)
      .maybeSingle(),
    "último convite",
  ) as { mostrado_em: string } | null;
  return c?.mostrado_em ?? null;
}

export async function convitesHoje(campanhaId: string, agora: Date) {
  const { inicio, fim } = limitesDoDia(agora);
  const { count, error } = await db()
    .from("invites")
    .select("id", { count: "exact", head: true })
    .eq("campaign_id", campanhaId)
    .gte("mostrado_em", inicio)
    .lt("mostrado_em", fim);
  if (error) throw new Error(`convites de hoje: ${error.message}`);
  return count ?? 0;
}

// Convite mais recente do cliente nesta campanha que ainda pode ser salvo ou usado.
export async function conviteAberto(clienteId: string, campanhaId: string) {
  return ou(
    await db()
      .from("invites")
      .select("*")
      .eq("customer_id", clienteId)
      .eq("campaign_id", campanhaId)
      .in("status", ["mostrado", "salvo"])
      .order("mostrado_em", { ascending: false })
      .limit(1)
      .maybeSingle(),
    "convite aberto",
  ) as Convite | null;
}

export async function convitesDoCliente(clienteId: string) {
  return ou(
    await db().from("invites").select("*").eq("customer_id", clienteId).order("mostrado_em", { ascending: false }),
    "convites do cliente",
  ) as Convite[];
}

// ---------- salão: check-ins, cartela, selos e benefícios ----------

export async function buscarCheckin(id: string) {
  return ou(await db().from("checkins").select("*").eq("id", id).maybeSingle(), "check-in") as Checkin | null;
}

export async function checkinsDoCliente(clienteId: string, restauranteId?: string) {
  let q = db().from("checkins").select("*").eq("customer_id", clienteId);
  if (restauranteId) q = q.eq("restaurant_id", restauranteId);
  return ou(await q.order("criado_em", { ascending: false }), "check-ins do cliente") as Checkin[];
}

export async function cartelaAberta(clienteId: string, restauranteId: string) {
  const c = ou(
    await db()
      .from("stamp_cards")
      .select("*")
      .eq("customer_id", clienteId)
      .eq("restaurant_id", restauranteId)
      .is("concluida_em", null)
      .maybeSingle(),
    "cartela aberta",
  ) as Omit<Cartela, "selos"> | null;
  if (!c) return null;
  return { ...c, selos: await selosDaCartela(c.id) };
}

export async function buscarCartela(id: string) {
  const c = ou(await db().from("stamp_cards").select("*").eq("id", id).maybeSingle(), "cartela") as Omit<Cartela, "selos"> | null;
  return c && { ...c, selos: await selosDaCartela(c.id) };
}

async function selosDaCartela(cartelaId: string) {
  const linhas = ou(await db().from("stamps").select("quantidade").eq("stamp_card_id", cartelaId), "selos") as { quantidade: number }[];
  return linhas.reduce((t, s) => t + s.quantidade, 0);
}

export async function seloDoCheckin(checkinId: string) {
  return ou(await db().from("stamps").select("stamp_card_id, quantidade").eq("checkin_id", checkinId).maybeSingle(), "selo do check-in") as {
    stamp_card_id: string;
    quantidade: number;
  } | null;
}

export async function usoDoisPorUm(clienteId: string, restauranteId: string) {
  return ou(
    await db()
      .from("benefit_uses")
      .select("*")
      .eq("customer_id", clienteId)
      .eq("restaurant_id", restauranteId)
      .eq("tipo", "dois_por_um")
      .maybeSingle(),
    "uso do 2 por 1",
  ) as UsoBeneficio | null;
}

export async function usosDoCheckin(checkinId: string) {
  return ou(await db().from("benefit_uses").select("*").eq("checkin_id", checkinId), "usos do check-in") as UsoBeneficio[];
}

// Benefícios do teto diário usados hoje no restaurante (o prêmio da cartela não entra).
export async function usosHoje(restauranteId: string, agora: Date) {
  const { inicio, fim } = limitesDoDia(agora);
  const { count, error } = await db()
    .from("benefit_uses")
    .select("id", { count: "exact", head: true })
    .eq("restaurant_id", restauranteId)
    .in("tipo", ["dois_por_um", "cortesia"])
    .gte("usado_em", inicio)
    .lt("usado_em", fim);
  if (error) throw new Error(`usos de hoje: ${error.message}`);
  return count ?? 0;
}

export async function checkinHoje(clienteId: string, restauranteId: string, agora: Date) {
  const { inicio, fim } = limitesDoDia(agora);
  const linhas = ou(
    await db()
      .from("checkins")
      .select("id")
      .eq("customer_id", clienteId)
      .eq("restaurant_id", restauranteId)
      .gte("criado_em", inicio)
      .lt("criado_em", fim)
      .limit(1),
    "check-in de hoje",
  ) as { id: string }[];
  return linhas.length > 0;
}

// Contas diferentes que fizeram check-in neste aparelho hoje.
export async function contasNoAparelhoHoje(deviceId: string, agora: Date) {
  const { inicio, fim } = limitesDoDia(agora);
  const linhas = ou(
    await db().from("checkins").select("customer_id").eq("device_id", deviceId).gte("criado_em", inicio).lt("criado_em", fim),
    "contas no aparelho",
  ) as { customer_id: string }[];
  return new Set(linhas.map((l) => l.customer_id));
}

// Tentativas erradas da palavra do dia, por cliente e dia da demo (6.5).
export const chavePalavra = (clienteId: string, agora: Date) => `palavra:${clienteId}:${momentoLocal(agora).data}`;
export async function tentativasPalavra(clienteId: string, agora: Date) {
  const linhas = ou(
    await db().from("limites").select("contagem").eq("chave", chavePalavra(clienteId, agora)),
    "tentativas da palavra",
  ) as { contagem: number }[];
  return linhas.reduce((t, l) => t + l.contagem, 0);
}
