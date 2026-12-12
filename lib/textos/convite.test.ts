import { describe, expect, it } from "vitest";
import { LIMITES_CONVITE, textoPadraoConvite, type DadosConvite } from "./convite";

const lucas: DadosConvite = {
  primeiroNome: "Lucas", tipo: "primeira_visita", pratoFavorito: "Lasanha à bolonhesa",
  bonus: { tipo: "cortesia", item: "Tiramisù" }, dias: [2, 3], horaInicio: 19, horaFim: 22, faltamSelos: null,
};

describe("7.3 texto padrão do convite (quando a IA falha)", () => {
  it("primeira visita: nomeia o prato, o 2 por 1 e o bônus", () => {
    expect(textoPadraoConvite(lucas)).toEqual({
      titulo: "Lasanha na mesa do salão",
      texto: "2 por 1 na primeira visita ao salão. Terça e quarta, das 19h às 22h, cortesia de tiramisù.",
    });
  });
  it("volta: lembra quantos selos faltam", () => {
    expect(textoPadraoConvite({ ...lucas, tipo: "volta", faltamSelos: 3 })).toEqual({
      titulo: "Faltam 3 selos na sua cartela",
      texto: "Terça e quarta, das 19h às 22h, cortesia de tiramisù.",
    });
  });
  it("respeita os limites de 40 e 120 caracteres, mesmo com nomes longos", () => {
    const r = textoPadraoConvite({ ...lucas, pratoFavorito: "Parmegiana de berinjela gratinada com muçarela de búfala", dias: [0, 1, 2, 3, 4, 5, 6] });
    expect(r.titulo.length).toBeLessThanOrEqual(LIMITES_CONVITE.titulo);
    expect(r.texto.length).toBeLessThanOrEqual(LIMITES_CONVITE.texto);
  });
  it("não usa tom de pressão nem explica o histórico do cliente", () => {
    const tudo = JSON.stringify([textoPadraoConvite(lucas), textoPadraoConvite({ ...lucas, tipo: "volta", faltamSelos: 1 })]).toLowerCase();
    for (const proibido of ["corra", "última chance", "vimos que", "toda semana"]) expect(tudo).not.toContain(proibido);
  });
});
