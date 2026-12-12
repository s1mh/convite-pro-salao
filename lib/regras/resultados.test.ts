import { describe, expect, it } from "vitest";
import { calcularResultados, type EntradaResultados } from "./resultados";

const agora = new Date("2026-12-12T12:00:00Z");
const diasAtras = (d: number) => new Date(agora.getTime() - d * 86400000).toISOString();
const R = "rest_a";

function base(): EntradaResultados {
  return { agora, dias: 28, restaurantesComSalao: 2, elegiveis: [], convites: [], checkins: [], usos: [], pedidos: [], campanhas: [] };
}
const eleg = (id: string, grupo: "teste" | "controle", d = 20, tipo: "primeira_visita" | "volta" = "primeira_visita") => ({ customer_id: id, restaurant_id: R, grupo, tipo, criado_em: diasAtras(d), simulado: true });
const visita = (id: string, d: number, ocioso = true) => ({ customer_id: id, restaurant_id: R, criado_em: diasAtras(d), em_horario_ocioso: ocioso, simulado: true });

describe("calcularResultados (seção 10)", () => {
  it("compara teste e controle e calcula as visitas a mais", () => {
    const e = base();
    // 10 no teste, 3 visitaram; 10 no controle, 1 visitou.
    for (let i = 0; i < 10; i++) e.elegiveis.push(eleg(`t${i}`, "teste"), eleg(`c${i}`, "controle"));
    e.checkins.push(visita("t0", 10), visita("t1", 10), visita("t2", 10, false), visita("c0", 5));
    // Dois 2 por 1 de lasanha (custo R$ 18) e duas cortesias de tiramisù (custo R$ 6).
    for (const [tipo, custo] of [["dois_por_um", 18], ["dois_por_um", 18], ["cortesia", 6], ["cortesia", 6]] as const)
      e.usos.push({ restaurant_id: R, usado_em: diasAtras(10), tipo, custo, simulado: true });
    const r = calcularResultados(e);
    expect(r.teste.taxaVisita).toBeCloseTo(0.3);
    expect(r.controle.taxaVisita).toBeCloseTo(0.1);
    expect(r.incremento).toBeCloseTo(0.2);
    expect(r.visitasAMais).toBe(2);
    expect(r.custoPorVisitaAMais).toBe(24); // R$ 48 em itens dados / 2 visitas a mais
    expect(r.custoPorTipo).toEqual({ dois_por_um: 36, cortesia: 12, premio: 0 });
    expect(r.eficiencia.taxa).toBeCloseTo(0.75);
    expect(r.simulado).toBe(true);
  });

  it("visita antes do convite ou depois de 30 dias não conta", () => {
    const e = base();
    e.elegiveis.push(eleg("t0", "teste", 27));
    e.checkins.push(visita("t0", 28)); // antes do convite
    expect(calcularResultados(e).teste.visitaram).toBe(0);
  });

  it("conta quem voltou (2 ou mais check-ins)", () => {
    const e = base();
    e.elegiveis.push(eleg("t0", "teste"), eleg("t1", "teste"));
    e.checkins.push(visita("t0", 15), visita("t0", 5), visita("t1", 5));
    const r = calcularResultados(e);
    expect(r.funil.voltaram).toBe(1);
    expect(r.segundaVisita).toMatchObject({ clientes: 1, de: 2 });
  });

  it("guarda-corpo: alerta quando o delivery do teste cai mais de 5% contra o controle", () => {
    const e = base();
    e.elegiveis.push(eleg("t0", "teste", 14), eleg("c0", "controle", 14));
    // Controle com 30 clientes (amostra mínima); os outros 29 não pedem nada e não mudam a conta.
    for (let i = 1; i < 30; i++) e.elegiveis.push(eleg(`c${i}`, "controle", 14));
    // Antes: os dois pediam 4 vezes em 28 dias. Depois (14 dias): controle 2, teste 1.
    for (const d of [40, 34, 25, 18]) e.pedidos.push({ customer_id: "t0", restaurant_id: R, criado_em: diasAtras(d) }, { customer_id: "c0", restaurant_id: R, criado_em: diasAtras(d) });
    e.pedidos.push({ customer_id: "c0", restaurant_id: R, criado_em: diasAtras(10) }, { customer_id: "c0", restaurant_id: R, criado_em: diasAtras(3) });
    e.pedidos.push({ customer_id: "t0", restaurant_id: R, criado_em: diasAtras(10) });
    const r = calcularResultados(e);
    expect(r.variacaoDelivery).toBeCloseTo(-0.5);
    expect(r.alertaDelivery).toBe(true);
  });

  it("com controle pequeno, mostra o número mas não dispara o alerta", () => {
    const e = base();
    e.elegiveis.push(eleg("t0", "teste", 14), eleg("c0", "controle", 14));
    for (const d of [40, 34, 25, 18]) e.pedidos.push({ customer_id: "t0", restaurant_id: R, criado_em: diasAtras(d) }, { customer_id: "c0", restaurant_id: R, criado_em: diasAtras(d) });
    e.pedidos.push({ customer_id: "c0", restaurant_id: R, criado_em: diasAtras(10) }, { customer_id: "c0", restaurant_id: R, criado_em: diasAtras(3) });
    const r = calcularResultados(e);
    expect(r.variacaoDelivery).toBeCloseTo(-1);
    expect(r.amostraPequena).toBe(true);
    expect(r.alertaDelivery).toBe(false);
  });

  it("sem alerta quando o delivery fica igual", () => {
    const e = base();
    e.elegiveis.push(eleg("t0", "teste", 14), eleg("c0", "controle", 14));
    for (const id of ["t0", "c0"]) for (const d of [40, 30, 10, 3]) e.pedidos.push({ customer_id: id, restaurant_id: R, criado_em: diasAtras(d) });
    const r = calcularResultados(e);
    expect(r.variacaoDelivery).toBeCloseTo(0);
    expect(r.alertaDelivery).toBe(false);
  });

  it("restaurantes ativos: campanha aprovada e check-in na última semana", () => {
    const e = base();
    e.campanhas.push({ restaurant_id: R, aprovada_em: diasAtras(20) }, { restaurant_id: "rest_b", aprovada_em: diasAtras(20) });
    e.checkins.push(visita("x", 3), { ...visita("y", 10), restaurant_id: "rest_b" });
    expect(calcularResultados(e).ativacao).toEqual({ ativos: 1, total: 2 });
  });

  it("a métrica principal conta só convites de primeira visita; os de volta ficam à parte", () => {
    const e = base();
    e.elegiveis.push(eleg("t0", "teste"), eleg("t1", "teste", 20, "volta"));
    const r = calcularResultados(e);
    expect(r.teste.clientes).toBe(1);
    expect(r.convitesVolta).toBe(1);
  });

  it("filtra por restaurante", () => {
    const e = base();
    e.elegiveis.push(eleg("t0", "teste"), { ...eleg("t1", "teste"), restaurant_id: "rest_b" });
    expect(calcularResultados({ ...e, restauranteId: R }).teste.clientes).toBe(1);
    expect(calcularResultados(e).teste.clientes).toBe(2);
  });
});
