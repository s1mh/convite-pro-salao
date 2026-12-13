import { describe, expect, it } from "vitest";
import { dimensionar, PREMISSAS } from "./dimensionamento";

describe("dimensionamento", () => {
  it("multiplica as etapas do funil em ordem", () => {
    const r = dimensionar("base");
    expect(r.etapas[0].pessoas).toBe(65_000_000 * 0.35);
    expect(r.novosAtivosAno).toBe(Math.round(65_000_000 * 0.35 * 0.15 * 0.6 * 0.96 * 0.15 * 0.45));
    expect(r.lacuna).toBe(2_500_000);
  });

  it("os cenários ficam em ordem: conservador < base < otimista", () => {
    const [c, b, o] = (["conservador", "base", "otimista"] as const).map((x) => dimensionar(x).novosAtivosAno);
    expect(c).toBeLessThan(b);
    expect(b).toBeLessThan(o);
  });

  it("dobrar a cobertura de restaurantes dobra o resultado", () => {
    const p = { ...PREMISSAS, restauranteNoComerFora: { ...PREMISSAS.restauranteNoComerFora, valores: { conservador: 0.2, base: 0.3, otimista: 0.5 } } };
    expect(dimensionar("base", p).novosAtivosAno / dimensionar("base").novosAtivosAno).toBeCloseTo(2, 2);
  });
});
