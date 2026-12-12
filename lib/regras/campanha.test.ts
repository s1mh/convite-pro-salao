import { describe, expect, it } from "vitest";
import { validarCampanha, type CampanhaEditavel } from "./campanha";
import { campanhaNonna, cardapioNonna, financeiroNonna, ocupacaoNonna } from "./exemplos";
import { ajustarSugestaoOfertas, margemCortesia, margemDoisPorUm, margemPremio, margemSeloDobro } from "./margem";

const boa: CampanhaEditavel = campanhaNonna;
const falhas = (c: CampanhaEditavel, f = financeiroNonna) =>
  validarCampanha(c, ocupacaoNonna, cardapioNonna, f).verificacoes.filter((v) => !v.ok).map((v) => v.regra);

describe("6.3 trava de margem (mesa de 2: ticket R$ 180, custo R$ 70)", () => {
  it("2 por 1 na lasanha (R$ 59,90 no salão): (180 − 59,90 − 70) ÷ (180 − 59,90) = 42%", () => {
    expect(margemDoisPorUm(59.9, financeiroNonna)).toBeCloseTo(50.1 / 120.1);
  });
  it("cortesia de tiramisù (custo R$ 6): (180 − 70 − 6) ÷ 180 = 58%", () => {
    expect(margemCortesia(6, financeiroNonna)).toBeCloseTo(104 / 180);
  });
  it("selo em dobro com a pizza (custo R$ 28) em 5 selos: R$ 5,60 por visita", () => {
    expect(margemSeloDobro(28, 5, financeiroNonna)).toBeCloseTo((180 - 70 - 5.6) / 180);
  });
  it("prêmio pizza de burrata: (180 − 70 − 28) ÷ 180 = 46%", () => {
    expect(margemPremio(28, financeiroNonna)).toBeCloseTo(82 / 180);
  });
});

describe("validarCampanha (quadro do copiloto)", () => {
  it("aprova a campanha da Nonna Rosa", () => {
    const r = validarCampanha(boa, ocupacaoNonna, cardapioNonna, financeiroNonna);
    expect(r.ok).toBe(true);
    expect(r.margens.dois_por_um).toBeCloseTo(0.417, 3);
  });
  it("falha da demo: campanha bloqueada pela trava de margem", () => {
    // Restaurante com margem mínima de 45%: o 2 por 1 na lasanha não cabe mais.
    const r = validarCampanha(boa, ocupacaoNonna, cardapioNonna, { ...financeiroNonna, margem_minima: 0.45 });
    expect(r.ok).toBe(false);
    const bloqueio = r.verificacoes.find((v) => v.regra === "dois_por_um_margem")!;
    expect(bloqueio.ok).toBe(false);
    expect(bloqueio.detalhe).toContain("abaixo do mínimo de 45%");
  });
  it("bloqueia hora que não é ociosa e horário de pico", () => {
    expect(falhas({ ...boa, hora_inicio: 17 })).toEqual(["ocioso"]);
    expect(falhas({ ...boa, dias: [5] })).toEqual(["ocioso"]);
  });
  it("2 por 1 precisa ser prato do salão; cortesia não pode ser prato", () => {
    expect(falhas({ ...boa, item_2por1: "item_nonna_13" })).toEqual(["dois_por_um_item"]);
    expect(falhas({ ...boa, bonus_item: "item_nonna_02" })).toEqual(["bonus_item"]);
  });
  it("prêmio não pode ser o mesmo item da cortesia", () => {
    expect(falhas({ ...boa, premio_item: "item_nonna_13" })).toEqual(["premio_diferente"]);
  });
  it("selo em dobro: sem item de cortesia, com a margem do selo extra", () => {
    const r = validarCampanha({ ...boa, bonus_tipo: "selo_dobro", bonus_item: null }, ocupacaoNonna, cardapioNonna, financeiroNonna);
    expect(r.ok).toBe(true);
    expect(r.margens.bonus).toBeCloseTo((180 - 70 - 5.6) / 180);
  });
  it("cartela fora de 3 a 10 selos e limites zerados", () => {
    expect(falhas({ ...boa, selos_cartela: 2 })).toContain("selos");
    expect(falhas({ ...boa, limite_diario: 0, teto_diario: 0 })).toEqual(["limite_diario", "teto_diario"]);
  });
  it("campanha sem dias ou com horário invertido", () => {
    expect(falhas({ ...boa, dias: [] })).toEqual(["dias", "ocioso"]);
    expect(falhas({ ...boa, hora_inicio: 22, hora_fim: 19 })).toEqual(["faixa", "ocioso"]);
  });
});

describe("7.1 o código confere a sugestão da IA", () => {
  it("sugestão boa passa sem mudança", () => {
    expect(ajustarSugestaoOfertas(boa, cardapioNonna, financeiroNonna)).toMatchObject({ ajustado: false, ofertas: boa });
  });
  it("item inventado pela IA é trocado por um do cardápio, e o motivo aparece", () => {
    const r = ajustarSugestaoOfertas({ ...boa, bonus_item: "item_que_nao_existe" }, cardapioNonna, financeiroNonna);
    expect(r.ajustado).toBe(true);
    expect(cardapioNonna.some((i) => i.id === r.ofertas.bonus_item)).toBe(true);
    expect(r.motivos[0]).toContain("Cortesia: item fora do cardápio não serve");
  });
  it("2 por 1 que derruba a margem é trocado pelo prato mais caro que cabe", () => {
    // Com margem mínima de 41,5%, a lasanha (41,7%) ainda cabe; o fettuccine (R$ 57,90) também.
    const r = ajustarSugestaoOfertas({ ...boa, item_2por1: "item_nonna_07" }, cardapioNonna, { ...financeiroNonna, margem_minima: 0.415 });
    expect(r.ofertas.item_2por1).toBe("item_nonna_01");
  });
  it("cartela com selos fora da faixa é ajustada", () => {
    expect(ajustarSugestaoOfertas({ ...boa, selos_cartela: 15 }, cardapioNonna, financeiroNonna).ofertas.selos_cartela).toBe(10);
  });
});
