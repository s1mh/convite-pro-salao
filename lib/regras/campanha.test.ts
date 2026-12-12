import { describe, expect, it } from "vitest";
import { validarCampanha } from "./campanha";
import { financeiroForno } from "./exemplos";
import type { Ocupacao } from "./tipos";

// Terça e quarta: 18h e 19h vazias (30%), 20h normal (50%). Sexta 19h: pico (90%).
const ocupacoes: Ocupacao[] = [
  ...[2, 3].flatMap((dia) => [
    { dia_semana: dia, hora: 18, ocupacao_media: 0.3 },
    { dia_semana: dia, hora: 19, ocupacao_media: 0.3 },
    { dia_semana: dia, hora: 20, ocupacao_media: 0.5 },
  ]),
  { dia_semana: 5, hora: 19, ocupacao_media: 0.9 },
];
const boa = { dias: [2, 3], hora_inicio: 18, hora_fim: 20, desconto_reais: 15, desconto_maximo: 20, validade_dias: 21, limite_diario: 10, teto_diario_usos: 10 };
const falhas = (c: typeof boa) => validarCampanha(c, ocupacoes, financeiroForno).verificacoes.filter((v) => !v.ok).map((v) => v.regra);

describe("validarCampanha (quadro do copiloto)", () => {
  it("aprova a campanha da Forno da Vila", () => {
    expect(validarCampanha(boa, ocupacoes, financeiroForno).ok).toBe(true);
  });
  it("bloqueia hora que não é ociosa", () => {
    expect(falhas({ ...boa, hora_fim: 21 })).toEqual(["ocioso"]);
  });
  it("bloqueia horário de pico", () => {
    expect(falhas({ ...boa, dias: [5], hora_inicio: 19 })).toEqual(["ocioso", "sem_pico"]);
  });
  it("bloqueia desconto que derruba a margem", () => {
    expect(falhas({ ...boa, desconto_reais: 18 })).toEqual(["margem_minima"]);
  });
  it("bloqueia desconto acima do teto por visita", () => {
    expect(falhas({ ...boa, desconto_maximo: 10 })).toEqual(["desconto_maximo"]);
  });
  it("bloqueia campanha sem dias, com horário invertido ou limites zerados", () => {
    expect(falhas({ ...boa, dias: [] })).toEqual(["dias", "ocioso", "sem_pico"]);
    expect(falhas({ ...boa, hora_inicio: 20, hora_fim: 18 })).toEqual(["faixa", "ocioso", "sem_pico"]);
    expect(falhas({ ...boa, validade_dias: 0, limite_diario: 0, teto_diario_usos: 0 })).toEqual(["validade", "limite_diario", "teto_diario"]);
  });
});
