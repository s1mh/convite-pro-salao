// Criação de convites: depois do pedido (6.2) e de volta pelo QR da mesa.
// Quem decide é a regra em lib/regras. Aqui só buscamos os dados e gravamos.
import "server-only";
import { distanciaKm } from "@/lib/regras/distancia";
import { verificarConviteQrMesa, verificarElegibilidade } from "@/lib/regras/elegibilidade";
import { REGRAS } from "@/lib/regras/config";
import { fimDaValidade } from "@/lib/regras/horario";
import type { Campanha } from "@/lib/regras/tipos";
import { escreverConvite } from "@/lib/ia/convite";
import { pratoFavorito } from "./restaurante";
import {
  buscarCliente,
  buscarPedido,
  buscarRestaurante,
  campanhaAtiva,
  conviteDoPedido,
  convitesHoje,
  datasDosPedidos,
  ultimoConviteEm,
  type Cliente,
  type Convite,
  type Restaurante,
} from "./dados";
import { db, ou } from "./supabase";

const DIA_MS = 24 * 60 * 60 * 1000;

type DadosGravacao = {
  campanha: Campanha;
  cliente: Cliente;
  restaurante: Restaurante;
  origem: "pos_pedido" | "qr_mesa";
  pedidoId: string | null;
  pedidos60: number;
  agora: Date;
};

// Texto do convite (7.3): escrito pela IA uma vez por cliente, campanha e origem,
// e reaproveitado depois (cache), para a tela não esperar a IA de novo.
async function textoDoConvite(d: DadosGravacao) {
  const anterior = ou(
    await db()
      .from("invites")
      .select("titulo, texto")
      .eq("customer_id", d.cliente.id)
      .eq("campaign_id", d.campanha.id)
      .eq("origem", d.origem)
      .order("mostrado_em", { ascending: false })
      .limit(1)
      .maybeSingle(),
    "texto em cache",
  ) as { titulo: string; texto: string } | null;
  if (anterior) return anterior;

  return escreverConvite(
    {
      primeiroNome: d.cliente.primeiro_nome,
      pedidosUltimos60Dias: d.pedidos60,
      distanciaKm: distanciaKm(d.cliente, d.restaurante),
      dias: d.campanha.dias,
      horaInicio: d.campanha.hora_inicio,
      horaFim: d.campanha.hora_fim,
      desconto: d.campanha.desconto_reais,
      restaurante: d.restaurante.nome,
      pratoFavorito: await pratoFavorito(d.cliente.id, d.restaurante.id),
    },
    d.origem,
  );
}

async function gravarConvite(dados: DadosGravacao) {
  const { campanha, cliente, agora } = dados;
  const texto = await textoDoConvite(dados);
  return ou(
    await db()
      .from("invites")
      .insert({
        campaign_id: campanha.id,
        customer_id: cliente.id,
        delivery_order_id: dados.pedidoId,
        origem: dados.origem,
        titulo: texto.titulo,
        texto: texto.texto,
        mostrado_em: agora.toISOString(),
        expira_em: fimDaValidade(campanha)!.toISOString(),
        status: "mostrado",
      })
      .select("*")
      .single(),
    "gravar convite",
  ) as Convite;
}

// Depois do pedido confirmado: decide se o cliente recebe o convite e grava.
// Chamar de novo para o mesmo pedido devolve o mesmo convite.
export async function conviteDepoisDoPedido(pedidoId: string, agora: Date) {
  const existente = await conviteDoPedido(pedidoId);
  if (existente) return { convite: existente, verificacoes: null };

  const pedido = await buscarPedido(pedidoId);
  if (!pedido) return { convite: null, verificacoes: null };
  const [cliente, restaurante, campanha] = await Promise.all([
    buscarCliente(pedido.customer_id),
    buscarRestaurante(pedido.restaurant_id),
    campanhaAtiva(pedido.restaurant_id, agora),
  ]);
  if (!cliente || !restaurante) return { convite: null, verificacoes: null };

  const desde = new Date(agora.getTime() - REGRAS.convite.janelaPedidosDias * DIA_MS);
  const [datas, ultimo, hoje] = await Promise.all([
    datasDosPedidos(cliente.id, restaurante.id, desde, agora),
    ultimoConviteEm(cliente.id, agora),
    campanha ? convitesHoje(campanha.id, agora) : Promise.resolve(0),
  ]);

  const r = verificarElegibilidade({
    agora,
    grupo: cliente.grupo,
    statusPedidoAtual: pedido.status,
    datasPedidos: datas,
    distanciaKm: distanciaKm(cliente, restaurante),
    campanha,
    ultimoConviteEm: ultimo,
    convitesHojeDoRestaurante: hoje,
  });
  // Quem passaria em todas as regras menos a do grupo entra na base de comparação
  // teste x controle (seção 10). O controle continua sem receber o convite.
  const passariaSemGrupo = r.verificacoes.every((v) => v.ok || v.regra === "grupo_teste");
  if (passariaSemGrupo && campanha)
    ou(
      await db()
        .from("elegiveis")
        .upsert(
          { customer_id: cliente.id, campaign_id: campanha.id, restaurant_id: restaurante.id, grupo: cliente.grupo, criado_em: agora.toISOString() },
          { onConflict: "customer_id,campaign_id", ignoreDuplicates: true },
        ),
      "registrar elegível",
    );
  if (!r.elegivel || !campanha) return { convite: null, verificacoes: r.verificacoes };

  const convite = await gravarConvite({ campanha, cliente, restaurante, origem: "pos_pedido", pedidoId, pedidos60: datas.length, agora });
  return { convite, verificacoes: r.verificacoes };
}

// Convite de volta para quem fez check-in pelo QR sem convite.
export async function conviteDeVolta(cliente: Cliente, restaurante: Restaurante, agora: Date) {
  const campanha = await campanhaAtiva(restaurante.id, agora);
  const [ultimo, hoje] = await Promise.all([ultimoConviteEm(cliente.id, agora), campanha ? convitesHoje(campanha.id, agora) : Promise.resolve(0)]);
  const r = verificarConviteQrMesa({ agora, grupo: cliente.grupo, campanha, ultimoConviteEm: ultimo, convitesHojeDoRestaurante: hoje });
  if (!r.elegivel || !campanha) return null;
  return gravarConvite({ campanha, cliente, restaurante, origem: "qr_mesa", pedidoId: null, pedidos60: 0, agora });
}
