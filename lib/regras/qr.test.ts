import { describe, expect, it } from "vitest";
import { gerarTokenMesa, verificarTokenMesa, caminhoCheckin } from "./qr";

describe("6.5 QR fixo da mesa", () => {
  const segredo = "segredo-de-teste";
  it("o token é sempre o mesmo para a mesma mesa", () => {
    expect(gerarTokenMesa("mesa_nonna_rosa_01", segredo)).toBe(gerarTokenMesa("mesa_nonna_rosa_01", segredo));
  });
  it("aceita o token certo", () => {
    expect(verificarTokenMesa("mesa_nonna_rosa_01", gerarTokenMesa("mesa_nonna_rosa_01", segredo), segredo)).toBe(true);
  });
  it("recusa o token de outra mesa", () => {
    expect(verificarTokenMesa("mesa_nonna_rosa_02", gerarTokenMesa("mesa_nonna_rosa_01", segredo), segredo)).toBe(false);
  });
  it("recusa token inventado, vazio ou feito com outro segredo", () => {
    expect(verificarTokenMesa("mesa_nonna_rosa_01", "abc", segredo)).toBe(false);
    expect(verificarTokenMesa("mesa_nonna_rosa_01", "", segredo)).toBe(false);
    expect(verificarTokenMesa("mesa_nonna_rosa_01", gerarTokenMesa("mesa_nonna_rosa_01", "outro"), segredo)).toBe(false);
  });
  it("sem segredo configurado, não gera QR", () => {
    expect(() => gerarTokenMesa("mesa_nonna_rosa_01", "")).toThrow();
  });
  it("monta o caminho do check-in", () => {
    expect(caminhoCheckin("mesa_nonna_rosa_01", segredo)).toMatch(/^\/checkin\/mesa_nonna_rosa_01\?t=[\w-]{16}$/);
  });
});
