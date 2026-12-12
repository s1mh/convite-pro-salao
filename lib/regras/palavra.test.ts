import { describe, expect, it } from "vitest";
import { conferirPalavra, normalizarPalavra, PALAVRAS, palavraDoDia } from "./palavra";

const S = "segredo-de-teste";
const terca19h = new Date("2026-12-15T19:00:00-03:00");

describe("palavra do dia", () => {
  it("é a mesma o dia inteiro e vem da lista", () => {
    const manha = palavraDoDia("rest_a", new Date("2026-12-15T09:00:00-03:00"), S);
    expect(palavraDoDia("rest_a", terca19h, S)).toBe(manha);
    expect(PALAVRAS).toContain(manha);
  });

  it("muda de um dia para o outro em pelo menos um dos próximos dias", () => {
    const dias = Array.from({ length: 7 }, (_, i) => palavraDoDia("rest_a", new Date(terca19h.getTime() + i * 86400000), S));
    expect(new Set(dias).size).toBeGreaterThan(1);
  });

  it("usa o dia de São Paulo, não o de Londres", () => {
    // 23h de terça em São Paulo já é quarta em UTC: a palavra ainda é a de terça.
    expect(palavraDoDia("rest_a", new Date("2026-12-15T23:30:00-03:00"), S)).toBe(palavraDoDia("rest_a", terca19h, S));
  });

  it("depende do segredo: sem ele não dá para descobrir", () => {
    const outras = Array.from({ length: 10 }, (_, i) => palavraDoDia("rest_a", terca19h, `outro-${i}`));
    expect(outras.some((p) => p !== palavraDoDia("rest_a", terca19h, S))).toBe(true);
    expect(() => palavraDoDia("rest_a", terca19h, "")).toThrow();
  });

  it("aceita maiúsculas, acento e espaços", () => {
    expect(normalizarPalavra("  Limão ")).toBe("limao");
    expect(normalizarPalavra("PAÇOCA")).toBe("pacoca");
    const certa = palavraDoDia("rest_a", terca19h, S);
    expect(conferirPalavra(` ${certa.toUpperCase()} `, "rest_a", terca19h, S)).toBe(true);
  });

  it("bloqueia palavra errada, vazia ou de outro dia", () => {
    const certa = palavraDoDia("rest_a", terca19h, S);
    const errada = PALAVRAS.find((p) => normalizarPalavra(p) !== normalizarPalavra(certa))!;
    expect(conferirPalavra(errada, "rest_a", terca19h, S)).toBe(false);
    expect(conferirPalavra("", "rest_a", terca19h, S)).toBe(false);
    const outroDia = Array.from({ length: 7 }, (_, i) => new Date(terca19h.getTime() + (i + 1) * 86400000)).find(
      (d) => palavraDoDia("rest_a", d, S) !== certa,
    )!;
    expect(conferirPalavra(certa, "rest_a", outroDia, S)).toBe(false);
  });
});
