// Sacola da demo: um item da loja, vindo da URL (?loja=&item=&qtd=). Sem carrinho guardado.
import "server-only";
import { z } from "zod";
import { buscarCardapio, buscarRestaurante, TAXA_SERVICO } from "./dados";

const esquema = z.object({ loja: z.string().min(1).max(60), item: z.string().min(1).max(60), qtd: z.coerce.number().int().min(1).max(9).catch(1) });

export async function lerSacola(busca: Record<string, string | string[] | undefined>) {
  const d = esquema.safeParse(busca);
  if (!d.success) return null;
  const [restaurante, cardapio] = await Promise.all([buscarRestaurante(d.data.loja), buscarCardapio(d.data.loja)]);
  const item = cardapio.find((i) => i.id === d.data.item && i.preco_delivery !== null);
  if (!restaurante || !item) return null;
  const subtotal = Math.round(item.preco_delivery! * d.data.qtd * 100) / 100;
  return { restaurante, item, cardapio, qtd: d.data.qtd, subtotal, taxaServico: TAXA_SERVICO };
}
