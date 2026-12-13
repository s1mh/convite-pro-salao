import { describe, expect, it } from "vitest";
import { aplicarAjuste, conferirAjuste, conferirEstimativa, descreverAjuste } from "./ajuste";
import { campanhaNonna, cardapioNonna, financeiroNonna, ocupacaoNonna } from "./exemplos";

const conferir = (a: Parameters<typeof conferirAjuste>[1], f = financeiroNonna) => conferirAjuste(campanhaNonna, a, ocupacaoNonna, cardapioNonna, f);

describe("ajuste sugerido pela IA no resumo da semana", () => {
  it("aceita baixar a cartela de 5 para 4 selos e descreve a mudança", () => {
    expect(conferir({ tipo: "selos", selos: 4 })).toEqual([]);
    expect(aplicarAjuste(campanhaNonna, { tipo: "selos", selos: 4 }).selos_cartela).toBe(4);
    expect(descreverAjuste(campanhaNonna, { tipo: "selos", selos: 4 }, cardapioNonna)).toBe("Cartela de 5 para 4 selos");
  });
  it("recusa mudar a cartela mais de 2 selos de uma vez", () => {
    expect(conferir({ tipo: "selos", selos: 8 })).toContain("A cartela muda no máximo 2 selos de uma vez");
  });
  it("recusa um ajuste que não muda nada", () => {
    expect(conferir({ tipo: "selos", selos: campanhaNonna.selos_cartela })).toContain("O ajuste não muda nada na campanha");
  });
  it("limite de convites: no máximo o dobro ou a metade", () => {
    expect(conferir({ tipo: "limite_convites", valor: campanhaNonna.limite_diario + 2 })).toEqual([]);
    expect(conferir({ tipo: "limite_convites", valor: campanhaNonna.limite_diario * 3 })).toContain("O limite de convites muda no máximo para o dobro ou a metade");
  });
  it("trocar a cortesia pelo selo em dobro passa na trava de margem", () => {
    expect(conferir({ tipo: "bonus", bonus_tipo: "selo_dobro", bonus_item: null })).toEqual([]);
  });
  it("a trava de margem do copiloto bloqueia um ajuste que dá prejuízo", () => {
    // Com margem mínima de 45%, o 2 por 1 na lasanha (42%) não cabe mais: o ajuste herda o bloqueio.
    const problemas = conferir({ tipo: "selos", selos: 4 }, { ...financeiroNonna, margem_minima: 0.45 });
    expect(problemas.some((p) => p.includes("abaixo"))).toBe(true);
  });
  it("dias: só inclui ou tira um dia, e só em horário tranquilo", () => {
    const sexta = conferir({ tipo: "dias", dias: [...campanhaNonna.dias, 5] });
    expect(sexta.some((p) => p.startsWith("Acima de 40%"))).toBe(true);
    expect(conferir({ tipo: "dias", dias: [campanhaNonna.dias[0]] })).toEqual([]);
  });
  it("manter a campanha é sempre aceito", () => {
    expect(conferir({ tipo: "nenhum" })).toEqual([]);
  });
});

describe("estimativa da IA: plausível ou descartada", () => {
  it("aceita segunda visita de 22% para 30%", () => {
    expect(conferirEstimativa({ metrica: "segunda_visita", de: 0.22, para: 0.3 })).toEqual([]);
  });
  it("recusa salto de 22% para 90%", () => {
    expect(conferirEstimativa({ metrica: "segunda_visita", de: 0.22, para: 0.9 })).toHaveLength(1);
  });
  it("recusa custo que cai mais da metade", () => {
    expect(conferirEstimativa({ metrica: "custo_por_visita", de: 42, para: 15 })).toHaveLength(1);
    expect(conferirEstimativa({ metrica: "custo_por_visita", de: 42, para: 35 })).toEqual([]);
  });
});
