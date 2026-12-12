import { describe, expect, it } from "vitest";
import { gerarTokenQr, verificarTokenQr, caminhoCheckin } from "./qr";

describe("6.5 QR fixo do salão (um por restaurante)", () => {
  const segredo = "segredo-de-teste";
  it("o token é sempre o mesmo para o mesmo restaurante", () => {
    expect(gerarTokenQr("rest_nonna_rosa", segredo)).toBe(gerarTokenQr("rest_nonna_rosa", segredo));
  });
  it("aceita o token certo", () => {
    expect(verificarTokenQr("rest_nonna_rosa", gerarTokenQr("rest_nonna_rosa", segredo), segredo)).toBe(true);
  });
  it("recusa o token de outro restaurante", () => {
    expect(verificarTokenQr("rest_bar_do_ze_luiz", gerarTokenQr("rest_nonna_rosa", segredo), segredo)).toBe(false);
  });
  it("recusa token inventado, vazio ou feito com outro segredo", () => {
    expect(verificarTokenQr("rest_nonna_rosa", "abc", segredo)).toBe(false);
    expect(verificarTokenQr("rest_nonna_rosa", "", segredo)).toBe(false);
    expect(verificarTokenQr("rest_nonna_rosa", gerarTokenQr("rest_nonna_rosa", "outro"), segredo)).toBe(false);
  });
  it("sem segredo configurado, não gera QR", () => {
    expect(() => gerarTokenQr("rest_nonna_rosa", "")).toThrow();
  });
  it("monta o caminho do check-in", () => {
    expect(caminhoCheckin("rest_nonna_rosa", segredo)).toMatch(/^\/checkin\/rest_nonna_rosa\?t=[\w-]{16}$/);
  });
});
