// Dados de uma visita (check-in) para as telas de sucesso e "Mostre a tela ao atendente".
import "server-only";
import type { ResultadoCheckin } from "@/lib/regras/beneficios";
import type { Verificacao } from "@/lib/regras/tipos";
import { buscarCardapio, buscarCartela, buscarCheckin, buscarConvite, buscarMesa, buscarRestaurante, campanhaAtiva, seloDoCheckin, usosDoCheckin, visitanteDoCliente } from "./dados";

export type DecisaoCheckin = ResultadoCheckin & {
  falha: string | null;
  porta: { tipo: "qr_mesa" } | { tipo: "botao_app"; distanciaM: number };
  contexto: {
    tinhaBeneficioSalvo: "primeira_visita" | "volta" | null;
    jaUsouDoisPorUm: boolean;
    usosHoje: number;
    tetoDiario: number | null;
    contasNoAparelho: number;
    palavra: boolean;
    marketing: boolean;
  };
  conviteDeVolta: { id: string | null; verificacoes: Verificacao[] } | null;
};

export async function lerVisita(checkinId: string, clienteId: string) {
  const checkin = await buscarCheckin(checkinId);
  if (!checkin || checkin.customer_id !== clienteId) return null;
  const decisao = checkin.decisao as DecisaoCheckin | null;
  const [restaurante, cardapio, usos, selo, mesa, campanha, volta] = await Promise.all([
    buscarRestaurante(checkin.restaurant_id),
    buscarCardapio(checkin.restaurant_id),
    usosDoCheckin(checkin.id),
    seloDoCheckin(checkin.id),
    checkin.table_id ? buscarMesa(checkin.table_id) : Promise.resolve(null),
    campanhaAtiva(checkin.restaurant_id, visitanteDoCliente(clienteId)),
    decisao?.conviteDeVolta?.id ? buscarConvite(decisao.conviteDeVolta.id) : Promise.resolve(null),
  ]);
  if (!restaurante) return null;
  const cartela = selo ? await buscarCartela(selo.stamp_card_id) : null;
  return { checkin, decisao, restaurante, cardapio, usos, selo, cartela, mesa, campanha, volta };
}
