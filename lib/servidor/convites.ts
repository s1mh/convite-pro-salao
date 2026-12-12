// Criação de convites: depois do pedido (6.2) e de volta pelo QR da mesa.
// Quem decide é a regra em lib/regras. Aqui só buscamos os dados e gravamos.
import "server-only";
import { distanciaKm } from "@/lib/regras/distancia";
import { verificarConviteQrMesa, verificarElegibilidade } from "@/lib/regras/elegibilidade";
import { REGRAS } from "@/lib/regras/config";
import { fimDaValidade } from "@/lib/regras/horario";
import type { Campanha } from "@/lib/regras/tipos";
import { textoPadraoConvite } from "@/lib/textos/convite";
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

async function gravarConvite(dados: {
  campanha: Campanha;
  cliente: Cliente;
  restaurante: Restaurante;
  origem: "pos_pedido" | "qr_mesa";
  pedidoId: string | null;
  pedidos60: number;
  agora: Date;
}) {
  const { campanha, cliente, restaurante, agora } = dados;
  const texto = textoPadraoConvite(
    {
      primeiroNome: cliente.primeiro_nome,
      pedidosUltimos60Dias: dados.pedidos60,
      distanciaKm: distanciaKm(cliente, restaurante),
      dias: campanha.dias,
      horaInicio: campanha.hora_inicio,
      horaFim: campanha.hora_fim,
      desconto: campanha.desconto_reais,
    },
    dados.origem,
  );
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
