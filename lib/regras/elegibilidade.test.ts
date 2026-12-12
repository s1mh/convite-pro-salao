import { describe, expect, it } from "vitest";
import { frequenciaEmQueda, priorizar, tipoDeConvite, verificarConviteQrMesa, verificarElegibilidade, type EntradaElegibilidade } from "./elegibilidade";
import { campanhaNonna, em } from "./exemplos";

const agora = em("2026-12-11T21:00:00-03:00"); // sexta, o cliente acabou de pedir
const diasAtras = (n: number) => new Date(agora.getTime() - n * 86400000).toISOString();
const nuncaVeio = { ultimoCheckinEm: null, cartelaAberta: null };

// Cenário 1: Lucas pede a lasanha toda semana, mora a 1,2 km e nunca foi ao salão.
const lucas: EntradaElegibilidade = {
  agora,
  grupo: "teste",
  statusPedidoAtual: "confirmado",
  datasPedidos: [diasAtras(0), diasAtras(7), diasAtras(14), diasAtras(21)],
  distanciaKm: 1.2,
  campanha: campanhaNonna,
  participaComerFora: true,
  historico: nuncaVeio,
  ultimoConviteEm: null,
  convitesHojeDoRestaurante: 0,
};

// Cenário 2: Carla tem 2 de 5 selos e não vem há 25 dias.
const carla: EntradaElegibilidade = {
  ...lucas,
  distanciaKm: 0.9,
  datasPedidos: [diasAtras(0), diasAtras(14), diasAtras(28)],
  historico: { ultimoCheckinEm: diasAtras(25), cartelaAberta: { selos: 2, necessarios: 5, valida_ate: "2027-02-01T00:00:00Z" } },
};

const falhou = (e: EntradaElegibilidade) =>
  verificarElegibilidade(e)
    .verificacoes.filter((v) => !v.ok)
    .map((v) => v.regra);

describe("6.2 cenários do convite", () => {
  it("cenário 1, Lucas: convite de primeira visita, próximo horário na terça", () => {
    const r = verificarElegibilidade(lucas);
    expect(r.elegivel).toBe(true);
    expect(r.tipo).toBe("primeira_visita");
    expect(r.verificacoes).toHaveLength(9);
    expect(r.proximaJanela?.data).toBe("2026-12-15");
  });
  it("cenário 2, Carla: convite de volta, faltam 3 selos", () => {
    const r = verificarElegibilidade(carla);
    expect(r).toMatchObject({ elegivel: true, tipo: "volta", faltamSelos: 3 });
  });
  it("cenário 4, Bia: grupo de controle não recebe, e os bastidores dizem qual regra barrou", () => {
    const r = verificarElegibilidade({ ...lucas, grupo: "controle" });
    expect(r.elegivel).toBe(false);
    expect(r.verificacoes.find((v) => !v.ok)).toMatchObject({ regra: "grupo_teste", detalhe: "Cliente no grupo de controle: não recebe convite" });
  });
});

describe("6.2 as condições comuns", () => {
  it("2. pedido cancelado não gera convite", () => {
    expect(falhou({ ...lucas, statusPedidoAtual: "cancelado" })).toEqual(["pedido_confirmado"]);
  });
  it("3. só um pedido em 60 dias não basta; dois bastam", () => {
    expect(falhou({ ...lucas, datasPedidos: [diasAtras(0), diasAtras(70)] })).toEqual(["pedidos_recentes"]);
    expect(verificarElegibilidade({ ...lucas, datasPedidos: [diasAtras(0), diasAtras(59)] }).elegivel).toBe(true);
  });
  it("4. mais de 3 km é bloqueado; exatamente 3 km passa", () => {
    expect(falhou({ ...lucas, distanciaKm: 3.1 })).toEqual(["distancia"]);
    expect(verificarElegibilidade({ ...lucas, distanciaKm: 3 }).elegivel).toBe(true);
  });
  it("5. restaurante fora do Comer Fora, sem campanha, pausada ou em rascunho", () => {
    expect(falhou({ ...lucas, participaComerFora: false })).toContain("campanha_ativa");
    expect(falhou({ ...lucas, campanha: null })).toContain("campanha_ativa");
    expect(falhou({ ...lucas, campanha: { ...campanhaNonna, status: "pausada" } })).toContain("campanha_ativa");
    expect(falhou({ ...lucas, campanha: { ...campanhaNonna, status: "rascunho", aprovada_em: null } })).toContain("campanha_ativa");
  });
  it("6. horário do convite precisa cair nos próximos 7 dias", () => {
    // Com horizonte cheio, sempre há uma terça; com um dia só que não é hoje, também.
    expect(verificarElegibilidade({ ...lucas, campanha: { ...campanhaNonna, dias: [4] } }).proximaJanela?.data).toBe("2026-12-17");
  });
  it("7. recebeu convite há 3 dias: bloqueado; há 7 dias: libera", () => {
    expect(falhou({ ...lucas, ultimoConviteEm: diasAtras(3) })).toEqual(["intervalo_convites"]);
    expect(verificarElegibilidade({ ...lucas, ultimoConviteEm: diasAtras(7) }).elegivel).toBe(true);
  });
  it("8. limite diário de convites atingido", () => {
    expect(falhou({ ...lucas, convitesHojeDoRestaurante: 12 })).toEqual(["limite_diario"]);
    expect(verificarElegibilidade({ ...lucas, convitesHojeDoRestaurante: 11 }).elegivel).toBe(true);
  });
});

describe("6.2 tipo de convite pelo histórico no salão", () => {
  const cartela = (selos: number) => ({ selos, necessarios: 5, valida_ate: "2027-02-01T00:00:00Z" });
  it("nunca fez check-in: primeira visita", () => {
    expect(tipoDeConvite(nuncaVeio, agora)).toMatchObject({ tipo: "primeira_visita", ok: true });
  });
  it("veio há 20 dias: ainda não recebe o de volta; há 21, recebe", () => {
    expect(tipoDeConvite({ ultimoCheckinEm: diasAtras(20), cartelaAberta: cartela(2) }, agora).ok).toBe(false);
    expect(tipoDeConvite({ ultimoCheckinEm: diasAtras(21), cartelaAberta: cartela(2) }, agora)).toMatchObject({ tipo: "volta", ok: true, faltamSelos: 3 });
  });
  it("sem cartela aberta, cartela vencida ou completa: não recebe convite de volta", () => {
    expect(tipoDeConvite({ ultimoCheckinEm: diasAtras(30), cartelaAberta: null }, agora).ok).toBe(false);
    expect(tipoDeConvite({ ultimoCheckinEm: diasAtras(30), cartelaAberta: { ...cartela(2), valida_ate: diasAtras(1) } }, agora).ok).toBe(false);
    expect(tipoDeConvite({ ultimoCheckinEm: diasAtras(30), cartelaAberta: cartela(5) }, agora).ok).toBe(false);
  });
  it("quem tem check-in nunca recebe o 2 por 1 de novo pelo convite", () => {
    expect(verificarElegibilidade(carla).tipo).toBe("volta");
  });
});

describe("6.2 prioridade", () => {
  it("detecta queda: 1 pedido nos últimos 30 dias contra 3 nos 30 anteriores", () => {
    expect(frequenciaEmQueda([diasAtras(5), diasAtras(35), diasAtras(40), diasAtras(50)], agora)).toEqual({ emQueda: true, recentes: 1, anteriores: 3 });
  });
  it("frequência igual não é queda", () => {
    expect(frequenciaEmQueda([diasAtras(5), diasAtras(35)], agora).emQueda).toBe(false);
  });
  it("primeira visita antes de volta; dentro de cada tipo, quem está em queda primeiro", () => {
    const candidatos = [
      { id: "volta_queda", tipo: "volta" as const, datasPedidos: [diasAtras(20), diasAtras(31), diasAtras(38)] },
      { id: "primeira_estavel", tipo: "primeira_visita" as const, datasPedidos: [diasAtras(2), diasAtras(9), diasAtras(33), diasAtras(40)] },
      { id: "primeira_queda", tipo: "primeira_visita" as const, datasPedidos: [diasAtras(40), diasAtras(50)] },
      { id: "volta_estavel", tipo: "volta" as const, datasPedidos: [diasAtras(1), diasAtras(33)] },
    ];
    expect(priorizar(candidatos, 4, agora).map((c) => c.id)).toEqual(["primeira_queda", "primeira_estavel", "volta_queda", "volta_estavel"]);
    expect(priorizar(candidatos, 1, agora).map((c) => c.id)).toEqual(["primeira_queda"]);
  });
  it("zero vagas devolve lista vazia", () => {
    expect(priorizar([{ id: "x", tipo: "volta", datasPedidos: [] }], 0, agora)).toEqual([]);
  });
});

describe("cenário 3, Rafael: convite de volta depois do QR da mesa", () => {
  const base = { agora, grupo: "teste" as const, campanha: campanhaNonna, participaComerFora: true, ultimoConviteEm: null, convitesHojeDoRestaurante: 0 };
  it("chegou sem convite: ganha o convite de volta, mesmo sem olhar pedidos nem distância", () => {
    const r = verificarConviteQrMesa(base);
    expect(r).toMatchObject({ elegivel: true, tipo: "volta" });
    expect(r.verificacoes.map((v) => v.regra)).toEqual(["grupo_teste", "campanha_ativa", "horario_proximo", "intervalo_convites", "limite_diario"]);
  });
  it("grupo de controle, campanha pausada, convite recente e limite diário continuam bloqueando", () => {
    expect(verificarConviteQrMesa({ ...base, grupo: "controle" }).elegivel).toBe(false);
    expect(verificarConviteQrMesa({ ...base, campanha: { ...campanhaNonna, status: "pausada" } }).elegivel).toBe(false);
    expect(verificarConviteQrMesa({ ...base, ultimoConviteEm: diasAtras(2) }).elegivel).toBe(false);
    expect(verificarConviteQrMesa({ ...base, convitesHojeDoRestaurante: 12 }).elegivel).toBe(false);
  });
});
