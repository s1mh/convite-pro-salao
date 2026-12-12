import { describe, expect, it } from "vitest";
import { ajustarSugestao, limiteDescontoPelaMargem, margemDepoisDoDesconto, validarDesconto } from "./desconto";
import { financeiroForno } from "./exemplos";

describe("6.3 margem depois do desconto", () => {
  it("R$ 15 deixa a Forno da Vila com 34% de margem", () => {
    expect(Math.round(margemDepoisDoDesconto(15, financeiroForno) * 100)).toBe(34);
  });
  it("o limite pela margem de 30% é R$ 17,60", () => {
    expect(limiteDescontoPelaMargem(financeiroForno)).toBe(17.6);
  });
  it("sem espaço de margem, o limite é zero", () => {
    expect(limiteDescontoPelaMargem({ ticket_medio: 40, custo_medio: 30, margem_minima: 0.3 })).toBe(0);
  });
});

describe("6.3 validação do desconto da campanha", () => {
  it("R$ 15 passa", () => {
    expect(validarDesconto(15, 20, financeiroForno).ok).toBe(true);
  });
  it("exatamente no limite da margem passa", () => {
    expect(validarDesconto(17.6, 20, financeiroForno).ok).toBe(true);
  });
  it("R$ 20 é bloqueado pela margem, com mensagem clara", () => {
    const r = validarDesconto(20, 20, financeiroForno);
    expect(r.ok).toBe(false);
    const margem = r.verificacoes.find((v) => v.regra === "margem_minima")!;
    expect(margem.ok).toBe(false);
    expect(margem.detalhe).toContain("abaixo do mínimo de 30%");
    expect(margem.detalhe).toContain("R$ 17,60");
  });
  it("acima do teto por visita é bloqueado", () => {
    const r = validarDesconto(12, 10, financeiroForno);
    expect(r.ok).toBe(false);
    expect(r.verificacoes.find((v) => v.regra === "desconto_maximo")!.ok).toBe(false);
  });
  it("desconto zero ou negativo é bloqueado", () => {
    expect(validarDesconto(0, 20, financeiroForno).ok).toBe(false);
    expect(validarDesconto(-5, 20, financeiroForno).ok).toBe(false);
  });
});

describe("6.3 ajuste da sugestão da IA", () => {
  it("sugestão dentro do limite fica igual", () => {
    expect(ajustarSugestao(15, 20, financeiroForno)).toMatchObject({ valor: 15, ajustado: false, motivos: [] });
  });
  it("sugestão acima da margem cai para R$ 17 e explica", () => {
    const r = ajustarSugestao(25, 20, financeiroForno);
    expect(r.valor).toBe(17);
    expect(r.ajustado).toBe(true);
    expect(r.motivos[0]).toContain("margem");
  });
  it("sugestão acima do teto cai para o teto e explica", () => {
    const r = ajustarSugestao(15, 10, financeiroForno);
    expect(r.valor).toBe(10);
    expect(r.motivos[0]).toContain("teto de R$ 10");
  });
  it("centavos são arredondados para baixo", () => {
    expect(ajustarSugestao(12.9, 20, financeiroForno)).toMatchObject({ valor: 12, ajustado: true });
  });
  it("valor inválido vira zero (o restaurante escolhe)", () => {
    expect(ajustarSugestao(Number.NaN, 20, financeiroForno).valor).toBe(0);
    expect(ajustarSugestao(-3, 20, financeiroForno).valor).toBe(0);
  });
  it("sem espaço de margem, não há desconto", () => {
    const r = ajustarSugestao(10, 20, { ticket_medio: 40, custo_medio: 30, margem_minima: 0.3 });
    expect(r.valor).toBe(0);
    expect(r.motivos[0]).toContain("não há espaço");
  });
  it("o valor ajustado sempre passa na validação", () => {
    for (const sugerido of [1, 5, 15, 17.6, 18, 30, 100]) {
      const { valor } = ajustarSugestao(sugerido, 20, financeiroForno);
      expect(validarDesconto(valor, 20, financeiroForno).ok).toBe(true);
    }
  });
});
