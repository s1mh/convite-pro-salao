import { describe, expect, it } from "vitest";
import { dimensionar, peloMenosUm, PREMISSAS } from "./dimensionamento";

describe("dimensionamento", () => {
  it("multiplica as etapas do funil em ordem", () => {
    const r = dimensionar("base");
    expect(r.etapas[0].pessoas).toBe(65_000_000 * 0.35);
    const cobertura = 1 - 0.85 ** 2; // 2 restaurantes de sempre, 15% de chance cada
    expect(r.novosAtivosAno).toBe(Math.round(65_000_000 * 0.35 * cobertura * 0.6 * 0.96 * 0.15 * 0.45));
    expect(r.lacuna).toBe(2_500_000);
  });

  it("os cenários ficam em ordem: conservador < base < otimista", () => {
    const [c, b, o] = (["conservador", "base", "otimista"] as const).map((x) => dimensionar(x).novosAtivosAno);
    expect(c).toBeLessThan(b);
    expect(b).toBeLessThan(o);
  });

  it("com um restaurante de sempre por cliente, dobrar a cobertura dobra o resultado", () => {
    const p = { ...PREMISSAS, restauranteNoComerFora: { ...PREMISSAS.restauranteNoComerFora, valores: { conservador: 0.2, base: 0.3, otimista: 0.5 } } };
    expect(dimensionar("base", p, undefined, 1).novosAtivosAno / dimensionar("base", undefined, undefined, 1).novosAtivosAno).toBeCloseTo(2, 2);
  });

  it("mais restaurantes de sempre por cliente, mais chances de convite", () => {
    expect(peloMenosUm(0.15, 1)).toBeCloseTo(0.15);
    expect(peloMenosUm(0.15, 2)).toBeCloseTo(0.2775);
    expect(dimensionar("base", undefined, undefined, 2).novosAtivosAno).toBeGreaterThan(dimensionar("base", undefined, undefined, 1).novosAtivosAno);
  });
});
