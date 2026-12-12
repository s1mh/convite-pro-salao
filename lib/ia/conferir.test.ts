import { describe, expect, it } from "vitest";
import { conferirNumeros, conferirTexto, contarFrases, diaPorNome, usaDiaRelativo } from "./conferir";

const campanha = {
  dias: [2, 3],
  horaInicio: 19,
  horaFim: 22,
  itens: ["Lasanha à bolonhesa", "Tiramisù", "Pizza de burrata e presunto cru"],
  outrosItens: ["Nhoque ao sugo", "Pizza margherita", "Vinho tinto em taça", "Bruschetta"],
  dois_por_um: true,
  cortesia: true,
  selo_dobro: false,
  numeros: [5],
  distanciaKm: 1.2,
};

describe("conferirTexto (materiais e convite)", () => {
  it("aceita texto que só usa os dados da campanha", () => {
    expect(conferirTexto("Terça e quarta, das 19h às 22h: 2 por 1 na lasanha e tiramisù de cortesia. Fica a 1,2 km.", campanha)).toEqual([]);
  });
  it("aceita dias com acento, sem acento e com -feira, e a cartela de 5 selos", () => {
    expect(conferirTexto("Toda terca e quarta-feira das 19:00 às 22h. Junte 5 selos e ganhe a pizza de burrata.", campanha)).toEqual([]);
  });
  it("bloqueia qualquer valor em reais e porcentagem", () => {
    expect(conferirTexto("Duas lasanhas por R$ 59,90", campanha)[0]).toMatch(/preço/);
    expect(conferirTexto("Ganhe 30% na conta", campanha)[0]).toMatch(/Porcentagem/);
  });
  it("bloqueia horário, dia e data fora da campanha", () => {
    expect(conferirTexto("Venha às 21h", campanha)[0]).toMatch(/Horário/);
    expect(conferirTexto("Vale na sexta", campanha)[0]).toMatch(/sexta/);
    expect(conferirTexto("Vale no fim de semana", campanha)).toHaveLength(1);
    expect(conferirTexto("Te esperamos dia 15/12", campanha)[0]).toMatch(/Data/);
  });
  it("bloqueia número que não vem da campanha", () => {
    expect(conferirTexto("Faltam 3 selos", campanha)[0]).toMatch(/número 3/);
  });
  it("bloqueia item do cardápio fora da campanha, mas aceita a pizza do prêmio", () => {
    expect(conferirTexto("Nhoque de cortesia na terça", campanha)[0]).toMatch(/Nhoque/);
    expect(conferirTexto("Ganhe a pizza margherita", campanha)[0]).toMatch(/margherita/);
    expect(conferirTexto("Na última visita, a pizza é por nossa conta", campanha)).toEqual([]);
  });
  it("bloqueia promoção que não existe e benefício que a campanha não tem", () => {
    expect(conferirTexto("Sobremesa grátis na terça", campanha)[0]).toMatch(/Promoção/);
    expect(conferirTexto("Selo em dobro na terça", campanha)[0]).toMatch(/selo em dobro/);
    expect(conferirTexto("2 por 1 na lasanha", { ...campanha, dois_por_um: false })[0]).toMatch(/2 por 1/);
  });
  it("bloqueia distância errada", () => {
    expect(conferirTexto("Fica a 3 km de você", campanha)[0]).toMatch(/Distância/);
  });
  it("bloqueia pressão só quando pedido", () => {
    expect(conferirTexto("Corra, é a última chance!", campanha)).toEqual([]);
    expect(conferirTexto("Corra, é a última chance!", campanha, { semPressao: true })).toHaveLength(1);
  });
});

describe("conferirNumeros (resumo semanal)", () => {
  const dados = [42, 0.28, 315, 12.5];
  it("aceita números recebidos, em porcentagem e arredondados", () => {
    expect(conferirNumeros("Foram 42 convites, 28% de visitas e R$ 315 de desconto (R$ 12,50 por visita).", dados)).toEqual([]);
  });
  it("bloqueia número inventado", () => {
    expect(conferirNumeros("Foram 50 convites", dados)).toEqual(["O número 50 não está nos dados"]);
  });
});

describe("usaDiaRelativo (materiais)", () => {
  it("bloqueia hoje e amanhã, mas não palavras parecidas", () => {
    expect(usaDiaRelativo("Oi! Hoje tem 2 por 1 na lasanha")).toBe(true);
    expect(usaDiaRelativo("Volte amanhã")).toBe(true);
    expect(usaDiaRelativo("Segunda, terça e quarta, das 18h às 22h")).toBe(false);
  });
});

describe("apoio", () => {
  it("lê nomes de dias", () => {
    expect(diaPorNome("Terças-feiras")).toBe(2);
    expect(diaPorNome("sabado")).toBe(6);
    expect(diaPorNome("feriado")).toBeNull();
  });
  it("conta frases", () => {
    expect(contarFrases("Oi! Tudo bem? Venha na terça.")).toBe(3);
  });
});
