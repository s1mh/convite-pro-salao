import { describe, expect, it } from "vitest";
import { avaliarCheckin, validadeBeneficio, validadeCartela, type EntradaCheckin } from "./beneficios";
import { campanhaNonna, em } from "./exemplos";

const tercaAs1941 = em("2026-12-15T19:41:00-03:00");
const sextaAs20 = em("2026-12-18T20:00:00-03:00");

// Cenário 1: Lucas salvou o 2 por 1, chega na terça 19h41, escaneia o QR da mesa e digita a palavra.
const lucas: EntradaCheckin = {
  agora: tercaAs1941,
  restaurante: { usa_palavra_do_dia: true, raio_gps_m: 300 },
  porta: { tipo: "qr_mesa", tokenValido: true, mesaDoRestaurante: true },
  palavra: { correta: true, tentativasHoje: 0 },
  consentiuRegistroVisita: true,
  campanha: campanhaNonna,
  beneficioSalvo: { tipo: "primeira_visita", status: "salvo", expira_em: "2027-01-10T00:00:00Z" },
  jaUsouDoisPorUm: false,
  jaFezCheckinHoje: false,
  usosHojeNoRestaurante: 0,
  contasNoAparelhoHoje: 1,
  cartelaAberta: null,
};

describe("6.5 cenários do check-in", () => {
  it("cenário 1, Lucas: 2 por 1, cortesia do tiramisù e o primeiro selo de uma cartela nova", () => {
    const r = avaliarCheckin(lucas);
    expect(r).toMatchObject({
      feito: true,
      mensagem: "Mostre a tela ao atendente",
      emHorarioOcioso: true,
      beneficios: ["dois_por_um", "cortesia"],
      selos: 1,
      cartela: { selosAntes: 0, selosDepois: 1, necessarios: 5, completou: false, nova: true },
      usarBeneficioSalvo: true,
      oferecerConviteDeVolta: false,
    });
  });
  it("cenário 2, Carla: com o convite de volta, cortesia e o 3º selo; sem 2 por 1", () => {
    const r = avaliarCheckin({
      ...lucas,
      beneficioSalvo: { tipo: "volta", status: "salvo", expira_em: "2027-01-10T00:00:00Z" },
      jaUsouDoisPorUm: true,
      cartelaAberta: { selos: 2, necessarios: 5, valida_ate: "2027-02-01T00:00:00Z" },
    });
    expect(r).toMatchObject({ beneficios: ["cortesia"], selos: 1, cartela: { selosDepois: 3, nova: false }, usarBeneficioSalvo: true });
  });
  it("cenário 3, Rafael: escaneou o QR já sentado, sem convite; ganha o selo, não gasta o 2 por 1 e recebe o convite de volta", () => {
    const r = avaliarCheckin({ ...lucas, beneficioSalvo: null });
    expect(r.beneficios).not.toContain("dois_por_um");
    expect(r).toMatchObject({ feito: true, selos: 1, oferecerConviteDeVolta: true, usarBeneficioSalvo: false });
  });
  it("cenário 5, horário de pico (sexta 20h): selo sim; cortesia não; o 2 por 1 fica guardado", () => {
    const r = avaliarCheckin({ ...lucas, agora: sextaAs20 });
    expect(r).toMatchObject({ feito: true, emHorarioOcioso: false, beneficios: [], selos: 1, usarBeneficioSalvo: false, mensagem: "Check-in realizado" });
    expect(r.avisos.join(" ")).toContain("O 2 por 1 fica guardado para os horários do convite. Vale na terça, das 19h às 22h.");
    expect(r.avisos.join(" ")).toContain("A cortesia vale só nos horários tranquilos.");
  });
  it("regra da casa: com o 2 por 1 valendo em qualquer horário, sai mesmo na sexta", () => {
    const r = avaliarCheckin({ ...lucas, agora: sextaAs20, campanha: { ...campanhaNonna, dois_por_um_so_no_horario: false } });
    expect(r.beneficios).toEqual(["dois_por_um"]);
  });
});

describe("6.5 falhas testáveis pelos bastidores", () => {
  it("palavra do dia errada: não faz check-in e diz quantas tentativas restam", () => {
    const r = avaliarCheckin({ ...lucas, palavra: { correta: false, tentativasHoje: 0 } });
    expect(r).toMatchObject({ feito: false, motivo: "palavra_errada", beneficios: [], selos: 0 });
    expect(r.mensagem).toContain("mais 4 tentativa(s)");
  });
  it("5 tentativas no dia: pede ajuda ao atendente, mesmo com a palavra certa", () => {
    expect(avaliarCheckin({ ...lucas, palavra: { correta: true, tentativasHoje: 5 } }).motivo).toBe("tentativas_esgotadas");
  });
  it("check-in pelo botão longe do restaurante (GPS a 450 m): 'Chegue até lá'", () => {
    const r = avaliarCheckin({ ...lucas, porta: { tipo: "botao_app", distanciaM: 450 } });
    expect(r).toMatchObject({ feito: false, motivo: "longe" });
    expect(r.mensagem).toContain("Chegue até lá para usar seu benefício");
  });
  it("check-in pelo botão a 300 m ainda vale", () => {
    expect(avaliarCheckin({ ...lucas, porta: { tipo: "botao_app", distanciaM: 300 } }).feito).toBe(true);
  });
  it("2 por 1 já usado: o check-in vale, a cortesia também, mas o 2 por 1 não sai de novo", () => {
    const r = avaliarCheckin({ ...lucas, jaUsouDoisPorUm: true });
    expect(r.beneficios).toEqual(["cortesia"]);
    expect(r.avisos).toContain("O 2 por 1 vale uma vez por cliente e já foi usado.");
  });
});

describe("6.5 antifraude e limites", () => {
  it("QR inválido ou de outro restaurante não faz check-in", () => {
    expect(avaliarCheckin({ ...lucas, porta: { tipo: "qr_mesa", tokenValido: false, mesaDoRestaurante: true } }).motivo).toBe("qr_invalido");
    expect(avaliarCheckin({ ...lucas, porta: { tipo: "qr_mesa", tokenValido: true, mesaDoRestaurante: false } }).motivo).toBe("qr_de_outro_restaurante");
  });
  it("restaurante que não usa a palavra do dia não pede palavra", () => {
    expect(avaliarCheckin({ ...lucas, restaurante: { usa_palavra_do_dia: false, raio_gps_m: 300 }, palavra: null }).feito).toBe(true);
  });
  it("sem o consentimento obrigatório, nada é registrado", () => {
    expect(avaliarCheckin({ ...lucas, consentiuRegistroVisita: false })).toMatchObject({ feito: false, motivo: "sem_consentimento" });
  });
  it("benefício salvo vencido não dá o 2 por 1", () => {
    const r = avaliarCheckin({ ...lucas, beneficioSalvo: { tipo: "primeira_visita", status: "salvo", expira_em: "2026-12-14T00:00:00Z" } });
    expect(r.beneficios).toEqual(["cortesia"]);
  });
  it("teto diário atingido: check-in e selo valem; benefícios ficam para outro dia", () => {
    const r = avaliarCheckin({ ...lucas, usosHojeNoRestaurante: 15 });
    expect(r).toMatchObject({ feito: true, beneficios: [], selos: 1, usarBeneficioSalvo: false });
    expect(avaliarCheckin({ ...lucas, usosHojeNoRestaurante: 14 }).beneficios).toEqual(["dois_por_um", "cortesia"]);
  });
  it("segundo check-in no mesmo dia: sem selo e sem outra cortesia", () => {
    const r = avaliarCheckin({ ...lucas, jaFezCheckinHoje: true, jaUsouDoisPorUm: true });
    expect(r).toMatchObject({ feito: true, selos: 0, beneficios: [] });
  });
  it("4ª conta no mesmo aparelho no dia: marca suspeito, mas não bloqueia (decisão do Samuel)", () => {
    expect(avaliarCheckin({ ...lucas, contasNoAparelhoHoje: 3 }).suspeito).toBe(false);
    expect(avaliarCheckin({ ...lucas, contasNoAparelhoHoje: 4 })).toMatchObject({ suspeito: true, feito: true, beneficios: ["dois_por_um", "cortesia"] });
  });
  it("campanha pausada: check-in sem selo e sem benefício", () => {
    expect(avaliarCheckin({ ...lucas, campanha: { ...campanhaNonna, status: "pausada" } })).toMatchObject({ feito: true, selos: 0, beneficios: [], cartela: null });
  });
});

describe("6.3 cartela de selos", () => {
  const comCartela = (selos: number) => ({ ...lucas, jaUsouDoisPorUm: true, beneficioSalvo: null, cartelaAberta: { selos, necessarios: 5, valida_ate: "2027-02-01T00:00:00Z" } });
  it("o 5º selo libera o prêmio na hora, junto da cortesia", () => {
    const r = avaliarCheckin(comCartela(4));
    expect(r.beneficios).toEqual(["cortesia", "premio"]);
    expect(r.cartela).toMatchObject({ selosDepois: 5, completou: true });
  });
  it("o prêmio sai mesmo com o teto diário atingido, porque já foi conquistado", () => {
    expect(avaliarCheckin({ ...comCartela(4), usosHojeNoRestaurante: 15 }).beneficios).toEqual(["premio"]);
  });
  it("selo em dobro no horário tranquilo vale 2", () => {
    const dobro = { ...campanhaNonna, bonus_tipo: "selo_dobro" as const, bonus_item: null };
    expect(avaliarCheckin({ ...comCartela(1), campanha: dobro })).toMatchObject({ selos: 2, cartela: { selosDepois: 3 } });
    expect(avaliarCheckin({ ...comCartela(1), campanha: dobro, agora: sextaAs20 }).selos).toBe(1);
  });
  it("selo em dobro com 4 de 5: completa a cartela e o selo que sobra não passa para a próxima", () => {
    const dobro = { ...campanhaNonna, bonus_tipo: "selo_dobro" as const, bonus_item: null };
    const r = avaliarCheckin({ ...comCartela(4), campanha: dobro });
    expect(r.cartela).toMatchObject({ selosAntes: 4, selosDepois: 5, completou: true });
    expect(r.beneficios).toEqual(["premio"]);
  });
  it("cartela vencida: começa uma nova", () => {
    const r = avaliarCheckin({ ...comCartela(3), cartelaAberta: { selos: 3, necessarios: 5, valida_ate: "2026-12-01T00:00:00Z" } });
    expect(r.cartela).toMatchObject({ selosAntes: 0, selosDepois: 1, nova: true });
  });
  it("cartela vale 3 meses; benefício salvo vale 30 dias", () => {
    expect(validadeCartela(em("2026-12-15T19:41:00-03:00")).toISOString()).toBe("2027-03-15T22:41:00.000Z");
    expect(validadeBeneficio(em("2026-12-11T21:00:00-03:00")).toISOString()).toBe("2027-01-11T00:00:00.000Z");
  });
});
