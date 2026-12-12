import { describe, expect, it } from "vitest";
import { avaliarCheckin, type EntradaCheckin } from "./checkin";
import { campanhaForno, em } from "./exemplos";
import { gerarTokenMesa, verificarTokenMesa, caminhoCheckin } from "./qr";

const tercaAs19 = em("2026-12-15T19:00:00-03:00");
const ok: EntradaCheckin = {
  agora: tercaAs19,
  restauranteDaMesa: "rest_forno_da_vila",
  consentiuRegistroVisita: true,
  convite: { status: "aceito", expira_em: "2027-01-01T15:00:00Z" },
  campanha: campanhaForno,
  jaUsouNestaCampanha: false,
  usosHojeNoRestaurante: 0,
  contasNoAparelhoHoje: 1,
};

describe("6.5 check-in e uso do desconto", () => {
  it("terça 19h com convite: desconto aplicado", () => {
    expect(avaliarCheckin(ok)).toMatchObject({ registrarVisita: true, aplicarDesconto: true, emHorarioOcioso: true, motivo: "desconto_aplicado" });
  });
  it("fora do horário: registra a visita, não dá desconto e diz quando vale", () => {
    const r = avaliarCheckin({ ...ok, agora: em("2026-12-18T20:00:00-03:00") }); // sexta
    expect(r).toMatchObject({ registrarVisita: true, aplicarDesconto: false, motivo: "fora_do_horario" });
    expect(r.mensagem).toContain("terça, das 18h às 20h");
  });
  it("um uso por cliente por campanha", () => {
    expect(avaliarCheckin({ ...ok, jaUsouNestaCampanha: true })).toMatchObject({ aplicarDesconto: false, motivo: "ja_usou" });
    expect(avaliarCheckin({ ...ok, convite: { ...ok.convite!, status: "usado" } }).motivo).toBe("ja_usou");
  });
  it("teto diário de descontos do restaurante", () => {
    expect(avaliarCheckin({ ...ok, usosHojeNoRestaurante: 10 })).toMatchObject({ aplicarDesconto: false, motivo: "teto_diario" });
    expect(avaliarCheckin({ ...ok, usosHojeNoRestaurante: 9 }).aplicarDesconto).toBe(true);
  });
  it("convite vencido", () => {
    expect(avaliarCheckin({ ...ok, convite: { status: "aceito", expira_em: "2026-12-15T12:00:00-03:00" } }).motivo).toBe("convite_expirado");
  });
  it("convite de outro restaurante", () => {
    expect(avaliarCheckin({ ...ok, restauranteDaMesa: "rest_sushi_kaze" }).motivo).toBe("convite_de_outro_restaurante");
  });
  it("campanha pausada", () => {
    expect(avaliarCheckin({ ...ok, campanha: { ...campanhaForno, status: "pausada" } }).motivo).toBe("campanha_inativa");
  });
  it("sem convite: registra a visita, sem desconto", () => {
    expect(avaliarCheckin({ ...ok, convite: null, campanha: null })).toMatchObject({ registrarVisita: true, aplicarDesconto: false, motivo: "sem_convite" });
  });
  it("sem o consentimento obrigatório, nada é registrado", () => {
    expect(avaliarCheckin({ ...ok, consentiuRegistroVisita: false })).toMatchObject({ registrarVisita: false, aplicarDesconto: false });
  });
  it("4ª conta no mesmo aparelho no dia: marca suspeito, mas não bloqueia (decisão do Samuel)", () => {
    expect(avaliarCheckin({ ...ok, contasNoAparelhoHoje: 3 }).suspeito).toBe(false);
    expect(avaliarCheckin({ ...ok, contasNoAparelhoHoje: 4 })).toMatchObject({ suspeito: true, aplicarDesconto: true });
  });
});

describe("6.5 QR fixo da mesa", () => {
  const segredo = "segredo-de-teste";
  it("o token é sempre o mesmo para a mesma mesa", () => {
    expect(gerarTokenMesa("mesa_forno_da_vila_01", segredo)).toBe(gerarTokenMesa("mesa_forno_da_vila_01", segredo));
  });
  it("aceita o token certo", () => {
    expect(verificarTokenMesa("mesa_forno_da_vila_01", gerarTokenMesa("mesa_forno_da_vila_01", segredo), segredo)).toBe(true);
  });
  it("recusa o token de outra mesa", () => {
    expect(verificarTokenMesa("mesa_forno_da_vila_02", gerarTokenMesa("mesa_forno_da_vila_01", segredo), segredo)).toBe(false);
  });
  it("recusa token inventado, vazio ou feito com outro segredo", () => {
    expect(verificarTokenMesa("mesa_forno_da_vila_01", "abc", segredo)).toBe(false);
    expect(verificarTokenMesa("mesa_forno_da_vila_01", "", segredo)).toBe(false);
    expect(verificarTokenMesa("mesa_forno_da_vila_01", gerarTokenMesa("mesa_forno_da_vila_01", "outro"), segredo)).toBe(false);
  });
  it("sem segredo configurado, não gera QR", () => {
    expect(() => gerarTokenMesa("mesa_forno_da_vila_01", "")).toThrow();
  });
  it("monta o caminho do check-in", () => {
    expect(caminhoCheckin("mesa_forno_da_vila_01", segredo)).toMatch(/^\/checkin\/mesa_forno_da_vila_01\?t=[\w-]{16}$/);
  });
});
