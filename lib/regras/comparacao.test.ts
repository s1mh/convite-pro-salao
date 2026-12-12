import { describe, expect, it } from "vitest";
import { compararDeliverySalao } from "./comparacao";
import { cardapioNonna } from "./exemplos";

const lasanha = cardapioNonna.find((i) => i.id === "item_nonna_01")!;

describe("6.4 comparação no convite", () => {
  it("exemplo do CLAUDE.md: hoje 1 lasanha por R$ 73,88; no salão 2 lasanhas por R$ 59,90", () => {
    const pedidoLucas = { subtotal: 64.9, taxa_entrega: 7.99, taxa_servico: 0.99, cupom: 0 };
    expect(compararDeliverySalao(pedidoLucas, lasanha)).toEqual({ hoje: 73.88, salao: { pratos: 2, total: 59.9 } });
  });
  it("cupom maior que o total não deixa o valor de hoje negativo", () => {
    expect(compararDeliverySalao({ subtotal: 10, taxa_entrega: 0, taxa_servico: 0, cupom: 15 }, lasanha)?.hoje).toBe(0);
  });
  it("prato que não é servido no salão não gera comparação", () => {
    expect(compararDeliverySalao({ subtotal: 10, taxa_entrega: 0, taxa_servico: 0, cupom: 0 }, { preco_salao: null })).toBeNull();
  });
});
