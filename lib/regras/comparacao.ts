// 6.4 Comparação no convite: o que a pessoa pagou hoje no delivery e o que leva no salão
// com o 2 por 1. Mostra só o que ela leva; o app nunca fala mal do delivery.
import type { ItemCardapio, PedidoDelivery } from "./tipos";

const centavos = (v: number) => Math.round(v * 100) / 100;

export function compararDeliverySalao(pedido: Omit<PedidoDelivery, "criado_em">, pratoDoisPorUm: Pick<ItemCardapio, "preco_salao">) {
  const hoje = centavos(Math.max(0, pedido.subtotal + pedido.taxa_entrega + pedido.taxa_servico - pedido.cupom));
  if (pratoDoisPorUm.preco_salao === null) return null; // prato que não é servido no salão: sem comparação
  return { hoje, salao: { pratos: 2, total: centavos(pratoDoisPorUm.preco_salao) } };
}
