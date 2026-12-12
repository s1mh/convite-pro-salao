// Consultas e gravações do lado do restaurante (painel, copiloto, materiais, resultados).
import "server-only";
import { REGRAS } from "@/lib/regras/config";
import { distanciaKm } from "@/lib/regras/distancia";
import { validarCampanha, type CampanhaEditavel } from "@/lib/regras/campanha";
import type { Campanha, Ocupacao } from "@/lib/regras/tipos";
import type { Materiais } from "@/lib/ia/materiais";
import { buscarCampanha, type Cliente, type Item, type Mesa, type Restaurante } from "./dados";
import { db, ou } from "./supabase";

const DIA_MS = 24 * 60 * 60 * 1000;

// O Supabase devolve no máximo 1000 linhas por vez: buscamos em páginas.
export async function todas<T>(consulta: (de: number, ate: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>, contexto: string) {
  const linhas: T[] = [];
  for (let de = 0; ; de += 1000) {
    const pagina = ou(await consulta(de, de + 999), contexto);
    linhas.push(...pagina);
    if (pagina.length < 1000) return linhas;
  }
}

// Clientes de delivery a até 3 km com 2 ou mais pedidos em 60 dias (entrada do copiloto).
export async function clientesProximos(r: Restaurante, agora: Date) {
  const desde = new Date(agora.getTime() - REGRAS.convite.janelaPedidosDias * DIA_MS).toISOString();
  const [pedidos, clientes] = await Promise.all([
    todas<{ customer_id: string }>(
      (de, ate) => db().from("delivery_orders").select("customer_id").eq("restaurant_id", r.id).neq("status", "cancelado").gte("criado_em", desde).not("customer_id", "like", "cli_v_%").range(de, ate),
      "pedidos do restaurante",
    ),
    todas<Cliente>((de, ate) => db().from("customers").select("*").not("id", "like", "cli_v_%").range(de, ate) /* sem as cópias do Lucas dos visitantes */, "clientes"),
  ]);
  const porCliente = new Map<string, number>();
  for (const p of pedidos) porCliente.set(p.customer_id, (porCliente.get(p.customer_id) ?? 0) + 1);
  return clientes.filter(
    (c) => (porCliente.get(c.id) ?? 0) >= REGRAS.convite.pedidosMinimos && distanciaKm(c, r) <= REGRAS.convite.distanciaMaximaKm,
  ).length;
}

// Prato que o cliente mais pede neste restaurante (entrada do convite personalizado).
export async function pratoFavorito(clienteId: string, restauranteId: string) {
  const pedidos = ou(
    await db().from("delivery_orders").select("itens").eq("customer_id", clienteId).eq("restaurant_id", restauranteId).neq("status", "cancelado"),
    "itens do cliente",
  ) as { itens: Item[] }[];
  const contagem = new Map<string, number>();
  for (const p of pedidos) for (const i of p.itens) contagem.set(i.nome, (contagem.get(i.nome) ?? 0) + i.quantidade);
  return [...contagem.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export async function mesasDoRestaurante(restauranteId: string) {
  return ou(await db().from("tables").select("*").eq("restaurant_id", restauranteId).order("numero"), "mesas") as Mesa[];
}

// Aprova uma campanha: confere tudo de novo no servidor, pausa a anterior e grava como ativa.
export async function aprovarCampanha(r: Restaurante, ocupacoes: Ocupacao[], c: CampanhaEditavel, explicacaoIa: string | null, agora: Date) {
  const validacao = validarCampanha(c, ocupacoes, r);
  if (!validacao.ok) return { ok: false as const, verificacoes: validacao.verificacoes };

  ou(await db().from("campaigns").update({ status: "pausada" }).eq("restaurant_id", r.id).eq("status", "ativa").select("id"), "pausar campanha anterior");
  const nova = ou(
    await db()
      .from("campaigns")
      .insert({ ...c, restaurant_id: r.id, status: "ativa", explicacao_ia: explicacaoIa, aprovada_em: agora.toISOString() })
      .select("id")
      .single(),
    "gravar campanha",
  ) as { id: string };
  return { ok: true as const, campanha: (await buscarCampanha(nova.id))! };
}

export async function salvarMateriais(campanhaId: string, materiais: Materiais) {
  ou(await db().from("campaigns").update({ materiais }).eq("id", campanhaId).select("id"), "salvar materiais");
}

export async function materiaisDaCampanha(campanhaId: string) {
  const c = ou(await db().from("campaigns").select("materiais").eq("id", campanhaId).maybeSingle(), "materiais") as {
    materiais: (Materiais & { display_mesa?: string }) | null;
  } | null;
  const m = c?.materiais;
  if (!m) return null;
  // Campanhas da v2 guardaram o texto como "display_mesa": hoje ele é o aviso do balcão.
  return { ...m, aviso_balcao: m.aviso_balcao ?? m.display_mesa ?? "" };
}

// Números simples dos últimos 7 dias. O painel completo, com grupo de controle, vem na Etapa 6.
export async function numerosDaSemana(r: Restaurante, agora: Date) {
  const desde = new Date(agora.getTime() - 7 * DIA_MS).toISOString();
  const ate = agora.toISOString();
  const [convites, checkins, usos] = await Promise.all([
    ou(
      await db().from("invites").select("status, aceito_em, campaigns!inner(restaurant_id)").eq("campaigns.restaurant_id", r.id).gte("mostrado_em", desde).lte("mostrado_em", ate),
      "convites da semana",
    ) as { status: string; aceito_em: string | null }[],
    ou(
      await db().from("checkins").select("id, criado_em, invite_id, em_horario_ocioso, suspeito, device_id, customers(primeiro_nome)").eq("restaurant_id", r.id).gte("criado_em", desde).lte("criado_em", ate).order("criado_em", { ascending: false }),
      "check-ins da semana",
    ) as unknown as { id: string; criado_em: string; invite_id: string | null; em_horario_ocioso: boolean; suspeito: boolean; device_id: string; customers: { primeiro_nome: string } | null }[],
    ou(
      await db().from("redemptions").select("desconto_reais, campaigns!inner(restaurant_id)").eq("campaigns.restaurant_id", r.id).gte("criado_em", desde).lte("criado_em", ate),
      "usos da semana",
    ) as { desconto_reais: number }[],
  ]);
  return {
    convitesMostrados: convites.length,
    convitesAceitos: convites.filter((c) => c.aceito_em).length,
    checkins: checkins.length,
    checkinsComConvite: checkins.filter((c) => c.invite_id).length,
    checkinsOciosos: checkins.filter((c) => c.em_horario_ocioso).length,
    descontosUsados: usos.length,
    totalDescontos: usos.reduce((s, u) => s + Number(u.desconto_reais), 0),
    suspeitos: checkins.filter((c) => c.suspeito),
  };
}

export type CampanhaComMateriais = Campanha & { materiais: Materiais | null };
