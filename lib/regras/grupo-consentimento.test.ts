import { describe, expect, it } from "vitest";
import { avaliarConsentimento, TEXTOS_CONSENTIMENTO } from "./consentimento";
import { podeReceberConvite, sortearGrupo } from "./grupo";
import { criarSorteio } from "../../scripts/seed/dados";

describe("6.6 grupo de controle", () => {
  it("sorteio abaixo de 0,8 é teste; a partir de 0,8 é controle", () => {
    expect(sortearGrupo(0)).toBe("teste");
    expect(sortearGrupo(0.799)).toBe("teste");
    expect(sortearGrupo(0.8)).toBe("controle");
  });
  it("em 10 mil sorteios, fica perto de 80/20", () => {
    const s = criarSorteio(1);
    let teste = 0;
    for (let i = 0; i < 10000; i++) if (sortearGrupo(s.numero()) === "teste") teste++;
    expect(teste / 10000).toBeGreaterThan(0.78);
    expect(teste / 10000).toBeLessThan(0.82);
  });
  it("controle nunca recebe convite", () => {
    expect(podeReceberConvite("controle")).toBe(false);
    expect(podeReceberConvite("teste")).toBe(true);
  });
});

describe("6.7 consentimento", () => {
  const agora = new Date("2026-12-15T22:00:00Z");
  it("o benefício não depende do marketing", () => {
    expect(avaliarConsentimento({ registro_visita: true, marketing: false }, agora).podeUsarBeneficio).toBe(true);
    expect(avaliarConsentimento({ registro_visita: true, marketing: true }, agora).podeUsarBeneficio).toBe(true);
  });
  it("sem o consentimento obrigatório, não há benefício, mesmo aceitando marketing", () => {
    expect(avaliarConsentimento({ registro_visita: false, marketing: true }, agora).podeUsarBeneficio).toBe(false);
  });
  it("guarda a versão do texto e a data do aceite", () => {
    expect(avaliarConsentimento({ registro_visita: true, marketing: false }, agora).registro).toEqual({
      versao_texto: TEXTOS_CONSENTIMENTO.versao,
      registro_visita: true,
      marketing: false,
      aceito_em: "2026-12-15T22:00:00.000Z",
    });
  });
});
