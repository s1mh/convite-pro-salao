import { describe, expect, it } from "vitest";
import { compararDeliverySalao } from "./comparacao";

describe("6.4 comparação delivery versus salão", () => {
  const pedidoLucas = { subtotal: 46.8, taxa_entrega: 14.99, taxa_servico: 0.99, cupom: 10 };

  it("exemplo do CLAUDE.md: R$ 52,78 no delivery e R$ 31,80 no salão", () => {
    expect(compararDeliverySalao(pedidoLucas, 15)).toEqual({ delivery: 52.78, salao: 31.8, economia: 20.98 });
  });
  it("sem cupom e com frete grátis", () => {
    expect(compararDeliverySalao({ subtotal: 30, taxa_entrega: 0, taxa_servico: 0.99, cupom: 0 }, 10)).toEqual({
      delivery: 30.99,
      salao: 20,
      economia: 10.99,
    });
  });
  it("desconto maior que o pedido não deixa o salão negativo", () => {
    expect(compararDeliverySalao({ subtotal: 12, taxa_entrega: 5, taxa_servico: 0, cupom: 0 }, 15).salao).toBe(0);
  });
  it("cupom maior que o total não deixa o delivery negativo", () => {
    expect(compararDeliverySalao({ subtotal: 10, taxa_entrega: 0, taxa_servico: 0, cupom: 15 }, 5).delivery).toBe(0);
  });
});
