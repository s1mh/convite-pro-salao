// 6.4 Comparação delivery versus salão, usando o pedido que o cliente acabou de fazer.
import type { PedidoDelivery } from "./tipos";

const centavos = (v: number) => Math.round(v * 100) / 100;

export function compararDeliverySalao(pedido: Omit<PedidoDelivery, "criado_em">, descontoConvite: number) {
  const delivery = centavos(Math.max(0, pedido.subtotal + pedido.taxa_entrega + pedido.taxa_servico - pedido.cupom));
  const salao = centavos(Math.max(0, pedido.subtotal - descontoConvite));
  return { delivery, salao, economia: centavos(delivery - salao) };
}
