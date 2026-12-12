// Convites (v2): depois do pedido (6.2), salvar o benefício e o convite de volta pelo QR.
// Quem decide é a regra em lib/regras. Aqui só buscamos os dados e gravamos.
import "server-only";
import { validadeBeneficio } from "@/lib/regras/beneficios";
import { REGRAS } from "@/lib/regras/config";
import { distanciaKm } from "@/lib/regras/distancia";
import { verificarConviteQrMesa, verificarElegibilidade, type HistoricoSalao } from "@/lib/regras/elegibilidade";
import { escreverConvite } from "@/lib/ia/convite";
import type { DadosConvite } from "@/lib/textos/convite";
import { iaForaDoAr } from "./ia-demo";
import {
  buscarCardapio,
  buscarCliente,
  buscarConvite,
  buscarPedido,
  buscarRestaurante,
  campanhaAtiva,
  visitanteDoCliente,
  cartelaAberta,
  checkinsDoCliente,
  conviteDoPedido,
  convitesHoje,
  pedidosDoCliente,
  ultimoConviteEm,
  type CampanhaCompleta,
  type Cliente,
  type Convite,
  type DecisaoConvite,
} from "./dados";
import { db, ou } from "./supabase";

const DIA_MS = 24 * 60 * 60 * 1000;

export async function historicoNoSalao(clienteId: string, restauranteId: string): Promise<HistoricoSalao> {
  const [checkins, cartela] = await Promise.all([checkinsDoCliente(clienteId, restauranteId), cartelaAberta(clienteId, restauranteId)]);
  return {
    ultimoCheckinEm: checkins[0]?.criado_em ?? null,
    cartelaAberta: cartela && { selos: cartela.selos, necessarios: cartela.selos_necessarios, valida_ate: cartela.valida_ate },
  };
}

// Texto do convite (7.3): a IA escreve e o código confere; se falhar, texto padrão.
// Cache: o mesmo cliente, na mesma campanha e no mesmo tipo de convite, reaproveita o
// texto que a IA já escreveu (a tela não espera a IA de novo e o texto não muda à toa).
async function textoDoConvite(campanha: CampanhaCompleta, cliente: Cliente, tipo: Convite["tipo"], faltamSelos: number | null) {
  const iaFora = await iaForaDoAr();
  const anteriores = ou(
    await db()
      .from("invites")
      .select("titulo, texto, texto_origem")
      .eq("customer_id", cliente.id)
      .eq("campaign_id", campanha.id)
      .eq("tipo", tipo)
      .order("mostrado_em", { ascending: false })
      .limit(5),
    "convites anteriores",
  ) as Pick<Convite, "titulo" | "texto" | "texto_origem">[];
  const emCache = iaFora ? null : anteriores.find((c) => c.texto_origem?.ia && (c.texto_origem.faltamSelos ?? null) === faltamSelos);
  if (emCache) return { titulo: emCache.titulo, texto: emCache.texto, origem: { ...emCache.texto_origem!, cache: true } };

  const [cardapio, restaurante] = await Promise.all([buscarCardapio(campanha.restaurant_id), buscarRestaurante(campanha.restaurant_id)]);
  const nome = (id: string | null) => cardapio.find((i) => i.id === id)?.nome ?? "";
  const dados: DadosConvite = {
    primeiroNome: cliente.primeiro_nome,
    tipo,
    // O título nomeia o prato do 2 por 1, que é o da foto do cartão.
    pratoFavorito: nome(campanha.item_2por1),
    bonus: campanha.bonus_tipo === "cortesia" ? { tipo: "cortesia", item: nome(campanha.bonus_item) } : { tipo: "selo_dobro" },
    dias: campanha.dias,
    horaInicio: campanha.hora_inicio,
    horaFim: campanha.hora_fim,
    faltamSelos,
  };
  const r = await escreverConvite(dados, restaurante?.nome ?? "", campanha, cardapio, iaFora);
  return { titulo: r.titulo, texto: r.texto, origem: { ...r.origem, faltamSelos } };
}

// Depois do pedido confirmado: decide se o cliente recebe o convite, grava a decisão no
// pedido (para os bastidores) e grava o convite. Chamar de novo devolve o mesmo convite.
export async function conviteDepoisDoPedido(pedidoId: string, agora: Date) {
  const existente = await conviteDoPedido(pedidoId);
  if (existente) return existente;
  const pedido = await buscarPedido(pedidoId);
  if (!pedido) return null;
  const [cliente, restaurante, campanha] = await Promise.all([
    buscarCliente(pedido.customer_id),
    buscarRestaurante(pedido.restaurant_id),
    campanhaAtiva(pedido.restaurant_id, visitanteDoCliente(pedido.customer_id)),
  ]);
  if (!cliente || !restaurante) return null;

  const desde = new Date(agora.getTime() - REGRAS.convite.janelaPedidosDias * DIA_MS);
  const [pedidos, ultimo, hoje, historico] = await Promise.all([
    pedidosDoCliente(cliente.id, restaurante.id, desde),
    ultimoConviteEm(cliente.id, agora),
    campanha ? convitesHoje(campanha.id, agora) : Promise.resolve(0),
    historicoNoSalao(cliente.id, restaurante.id),
  ]);

  const r = verificarElegibilidade({
    agora,
    grupo: cliente.grupo,
    statusPedidoAtual: pedido.status,
    datasPedidos: pedidos.filter((p) => new Date(p.criado_em) <= agora).map((p) => p.criado_em),
    distanciaKm: distanciaKm(cliente, restaurante),
    campanha,
    participaComerFora: restaurante.participa_comer_fora && restaurante.tem_salao,
    historico,
    ultimoConviteEm: ultimo,
    convitesHojeDoRestaurante: hoje,
  });
  const decisao: DecisaoConvite = {
    elegivel: r.elegivel,
    tipo: r.tipo,
    faltamSelos: r.faltamSelos,
    verificacoes: r.verificacoes,
    proximaJanela: r.proximaJanela?.data ?? null,
    texto: r.elegivel ? "padrao" : null,
  };
  ou(await db().from("delivery_orders").update({ decisao_convite: decisao }).eq("id", pedido.id).select("id"), "gravar decisão do convite");

  // Quem passaria em todas as regras menos a do grupo entra na base de comparação
  // teste x controle (seção 10). O controle continua sem receber o convite.
  const passariaSemGrupo = r.verificacoes.every((v) => v.ok || v.regra === "grupo_teste");
  if (passariaSemGrupo && campanha)
    ou(
      await db()
        .from("elegiveis")
        .upsert(
          { customer_id: cliente.id, campaign_id: campanha.id, restaurant_id: restaurante.id, grupo: cliente.grupo, tipo: r.tipo, criado_em: agora.toISOString() },
          { onConflict: "customer_id,campaign_id", ignoreDuplicates: true },
        ),
      "registrar elegível",
    );
  if (!r.elegivel || !campanha) return null;

  const texto = await textoDoConvite(campanha, cliente, r.tipo, r.faltamSelos);
  return ou(
    await db()
      .from("invites")
      .insert({
        campaign_id: campanha.id,
        customer_id: cliente.id,
        delivery_order_id: pedido.id,
        tipo: r.tipo,
        origem: "pos_pedido",
        titulo: texto.titulo,
        texto: texto.texto,
        texto_origem: texto.origem,
        mostrado_em: agora.toISOString(),
        expira_em: validadeBeneficio(agora).toISOString(),
        status: "mostrado",
      })
      .select("*")
      .single(),
    "gravar convite",
  ) as Convite;
}

// "Salvar benefício": guarda o convite na carteira. Vale 30 dias a partir de agora.
export async function salvarBeneficio(conviteId: string, clienteId: string, agora: Date) {
  const convite = await buscarConvite(conviteId);
  if (!convite || convite.customer_id !== clienteId) throw new Error("Convite não encontrado.");
  if (convite.status !== "mostrado") return convite;
  return ou(
    await db()
      .from("invites")
      .update({ status: "salvo", salvo_em: agora.toISOString(), expira_em: validadeBeneficio(agora).toISOString() })
      .eq("id", conviteId)
      .select("*")
      .single(),
    "salvar benefício",
  ) as Convite;
}

// Convite de volta para quem fez check-in pelo QR sem convite (cenário do Rafael).
// Já entra salvo na carteira: a pessoa está no salão e vê o convite na hora.
export async function conviteDeVolta(cliente: Cliente, campanha: CampanhaCompleta, faltamSelos: number, agora: Date) {
  const [ultimo, hoje] = await Promise.all([ultimoConviteEm(cliente.id, agora), convitesHoje(campanha.id, agora)]);
  const r = verificarConviteQrMesa({
    agora,
    grupo: cliente.grupo,
    campanha,
    participaComerFora: true,
    ultimoConviteEm: ultimo,
    convitesHojeDoRestaurante: hoje,
  });
  if (!r.elegivel) return { convite: null, verificacoes: r.verificacoes };
  const texto = await textoDoConvite(campanha, cliente, "volta", faltamSelos);
  const convite = ou(
    await db()
      .from("invites")
      .insert({
        campaign_id: campanha.id,
        customer_id: cliente.id,
        tipo: "volta",
        origem: "qr_mesa",
        titulo: texto.titulo,
        texto: texto.texto,
        texto_origem: texto.origem,
        mostrado_em: agora.toISOString(),
        salvo_em: agora.toISOString(),
        expira_em: validadeBeneficio(agora).toISOString(),
        status: "salvo",
      })
      .select("*")
      .single(),
    "gravar convite de volta",
  ) as Convite;
  return { convite, verificacoes: r.verificacoes };
}
