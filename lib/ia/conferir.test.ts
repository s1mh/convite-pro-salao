import { describe, expect, it } from "vitest";
import { conferirNumeros, conferirTexto, contarFrases, diaPorNome, usaDiaRelativo } from "./conferir";

const campanha = { desconto: 15, dias: [2, 3], horaInicio: 18, horaFim: 20, distanciaKm: 1.2 };

describe("conferirTexto (materiais e convite)", () => {
  it("aceita texto que só usa os dados da campanha", () => {
    expect(conferirTexto("Terça e quarta, das 18h às 20h, ganhe R$ 15 no salão. Você mora a 1,2 km!", campanha)).toEqual([]);
  });
  it("aceita dias com acento, sem acento e com -feira", () => {
    expect(conferirTexto("Toda terca e quarta-feira das 18:00 às 20h", campanha)).toEqual([]);
  });
  it("bloqueia valor em reais diferente do desconto", () => {
    expect(conferirTexto("Ganhe R$ 20 de desconto", campanha)).toHaveLength(1);
  });
  it("bloqueia porcentagem inventada", () => {
    expect(conferirTexto("Ganhe 30% de desconto", campanha)[0]).toMatch(/Porcentagem/);
  });
  it("bloqueia horário fora da campanha", () => {
    expect(conferirTexto("Venha às 21h", campanha)[0]).toMatch(/Horário/);
  });
  it("bloqueia dia fora da campanha e fim de semana", () => {
    expect(conferirTexto("Vale na sexta", campanha)[0]).toMatch(/sexta/);
    expect(conferirTexto("Vale no fim de semana", campanha)).toHaveLength(1);
  });
  it("bloqueia promoção que não existe", () => {
    expect(conferirTexto("Sobremesa grátis na terça", campanha)[0]).toMatch(/Promoção/);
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
    expect(usaDiaRelativo("Oi! Hoje você tem R$ 15 de desconto")).toBe(true);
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
