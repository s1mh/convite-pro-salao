import { describe, expect, it } from "vitest";
import { frequenciaEmQueda, priorizar, verificarConviteQrMesa, verificarElegibilidade, type EntradaElegibilidade } from "./elegibilidade";
import { campanhaForno, em } from "./exemplos";

const agora = em("2026-12-11T21:00:00-03:00"); // sexta, Lucas acabou de pedir
const diasAtras = (n: number) => new Date(agora.getTime() - n * 86400000).toISOString();

const lucas: EntradaElegibilidade = {
  agora,
  grupo: "teste",
  statusPedidoAtual: "confirmado",
  datasPedidos: [diasAtras(0), diasAtras(7), diasAtras(14), diasAtras(21)],
  distanciaKm: 1.2,
  campanha: campanhaForno,
  ultimoConviteEm: null,
  convitesHojeDoRestaurante: 0,
};

const falhou = (e: EntradaElegibilidade) =>
  verificarElegibilidade(e)
    .verificacoes.filter((v) => !v.ok)
    .map((v) => v.regra);

describe("6.2 elegibilidade do convite", () => {
  it("Lucas é elegível e a próxima janela é terça", () => {
    const r = verificarElegibilidade(lucas);
    expect(r.elegivel).toBe(true);
    expect(r.verificacoes).toHaveLength(8);
    expect(r.proximaJanela?.data).toBe("2026-12-15");
  });
  it("1. grupo de controle nunca recebe", () => {
    expect(falhou({ ...lucas, grupo: "controle" })).toEqual(["grupo_teste"]);
  });
  it("2. pedido cancelado não gera convite", () => {
    expect(falhou({ ...lucas, statusPedidoAtual: "cancelado" })).toEqual(["pedido_confirmado"]);
  });
  it("3. só um pedido em 60 dias não basta", () => {
    expect(falhou({ ...lucas, datasPedidos: [diasAtras(0), diasAtras(70)] })).toEqual(["pedidos_recentes"]);
  });
  it("3. dois pedidos em 60 dias bastam", () => {
    expect(verificarElegibilidade({ ...lucas, datasPedidos: [diasAtras(0), diasAtras(59)] }).elegivel).toBe(true);
  });
  it("4. mais de 3 km é bloqueado; exatamente 3 km passa", () => {
    expect(falhou({ ...lucas, distanciaKm: 3.1 })).toEqual(["distancia"]);
    expect(verificarElegibilidade({ ...lucas, distanciaKm: 3 }).elegivel).toBe(true);
  });
  it("5. sem campanha, campanha pausada, em rascunho ou vencida", () => {
    expect(falhou({ ...lucas, campanha: null })).toContain("campanha_ativa");
    expect(falhou({ ...lucas, campanha: { ...campanhaForno, status: "pausada" } })).toContain("campanha_ativa");
    expect(falhou({ ...lucas, campanha: { ...campanhaForno, status: "rascunho", aprovada_em: null } })).toContain("campanha_ativa");
    expect(falhou({ ...lucas, campanha: { ...campanhaForno, aprovada_em: "2026-11-01T12:00:00-03:00" } })).toContain("campanha_ativa");
  });
  it("6. sem horário da campanha nos próximos 7 dias", () => {
    // campanha vence no domingo, antes da próxima terça
    const curta = { ...campanhaForno, validade_dias: 2 };
    expect(falhou({ ...lucas, campanha: curta })).toEqual(["horario_proximo"]);
  });
  it("7. recebeu convite há 3 dias: bloqueado; há 7 dias: libera", () => {
    expect(falhou({ ...lucas, ultimoConviteEm: diasAtras(3) })).toEqual(["intervalo_convites"]);
    expect(verificarElegibilidade({ ...lucas, ultimoConviteEm: diasAtras(7) }).elegivel).toBe(true);
  });
  it("8. limite diário de convites atingido", () => {
    expect(falhou({ ...lucas, convitesHojeDoRestaurante: 10 })).toEqual(["limite_diario"]);
    expect(verificarElegibilidade({ ...lucas, convitesHojeDoRestaurante: 9 }).elegivel).toBe(true);
  });
});

describe("6.2 prioridade: frequência em queda primeiro", () => {
  it("detecta queda: 1 pedido nos últimos 30 dias contra 3 nos 30 anteriores", () => {
    expect(frequenciaEmQueda([diasAtras(5), diasAtras(35), diasAtras(40), diasAtras(50)], agora)).toEqual({
      emQueda: true,
      recentes: 1,
      anteriores: 3,
    });
  });
  it("frequência igual não é queda", () => {
    expect(frequenciaEmQueda([diasAtras(5), diasAtras(35)], agora).emQueda).toBe(false);
  });
  it("com 2 vagas, os clientes em queda vêm primeiro", () => {
    const candidatos = [
      { id: "a_estavel", datasPedidos: [diasAtras(2), diasAtras(9), diasAtras(33), diasAtras(40)] },
      { id: "b_queda", datasPedidos: [diasAtras(20), diasAtras(31), diasAtras(38), diasAtras(45)] },
      { id: "c_estavel_mais_pedidos", datasPedidos: [diasAtras(1), diasAtras(5), diasAtras(9), diasAtras(33), diasAtras(36)] },
      { id: "d_queda", datasPedidos: [diasAtras(40), diasAtras(50)] },
    ];
    expect(priorizar(candidatos, 2, agora).map((c) => c.id)).toEqual(["b_queda", "d_queda"]);
    expect(priorizar(candidatos, 3, agora).map((c) => c.id)).toEqual(["b_queda", "d_queda", "c_estavel_mais_pedidos"]);
  });
  it("zero vagas devolve lista vazia", () => {
    expect(priorizar([{ id: "x", datasPedidos: [] }], 0, agora)).toEqual([]);
  });
});

describe("convite de volta pelo QR da mesa", () => {
  const base = { agora, grupo: "teste" as const, campanha: campanhaForno, ultimoConviteEm: null, convitesHojeDoRestaurante: 0 };
  it("quem chega sem convite e está no grupo de teste ganha o convite, mesmo sem pedidos de delivery", () => {
    const r = verificarConviteQrMesa(base);
    expect(r.elegivel).toBe(true);
    expect(r.verificacoes.map((v) => v.regra)).toEqual(["grupo_teste", "campanha_ativa", "horario_proximo", "intervalo_convites", "limite_diario"]);
  });
  it("grupo de controle, campanha pausada, convite recente e limite diário continuam bloqueando", () => {
    expect(verificarConviteQrMesa({ ...base, grupo: "controle" }).elegivel).toBe(false);
    expect(verificarConviteQrMesa({ ...base, campanha: { ...campanhaForno, status: "pausada" } }).elegivel).toBe(false);
    expect(verificarConviteQrMesa({ ...base, ultimoConviteEm: diasAtras(2) }).elegivel).toBe(false);
    expect(verificarConviteQrMesa({ ...base, convitesHojeDoRestaurante: 10 }).elegivel).toBe(false);
  });
});
