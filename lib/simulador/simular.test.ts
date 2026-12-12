import { describe, expect, it } from "vitest";
import { gerarDados, ID_CAMPANHA_DEMO } from "@/scripts/seed/dados";
import type { Campanha } from "@/lib/regras/tipos";
import { simular, type EntradaSimulacao } from "./simular";

// Os dados do seed, em memória, com a campanha da Nonna Rosa e o histórico do salão.
const agora = new Date("2026-12-12T15:00:00Z");
const dados = gerarDados(agora);
const campanha: Campanha = { ...(dados.campanhas[0] as unknown as Campanha), id: ID_CAMPANHA_DEMO, status: "pausada" };
const deCenario = new Set(dados.clientes.filter((c) => c.cenario).map((c) => c.id));
const entrada: EntradaSimulacao = {
  agora,
  restaurantes: dados.restaurantes,
  mesas: dados.mesas,
  cardapio: dados.cardapio,
  clientes: dados.clientes.filter((c) => !deCenario.has(c.id)),
  pedidos: dados.pedidos.filter((p) => !deCenario.has(p.customer_id)),
  campanhas: [campanha],
  historico: {
    checkins: dados.checkins as EntradaSimulacao["historico"]["checkins"],
    cartelas: dados.cartelas as EntradaSimulacao["historico"]["cartelas"],
    selos: dados.selos as EntradaSimulacao["historico"]["selos"],
    usos: dados.usos as EntradaSimulacao["historico"]["usos"],
  },
};
const r = simular(entrada);
const grupoDe = new Map(dados.clientes.map((c) => [c.id, c.grupo]));
const checkin = new Map(r.checkins.map((c) => [c.id as string, c]));

describe("simulador de 4 semanas (8.3)", () => {
  it("o grupo de controle nunca recebe convite, mas é medido", () => {
    expect(r.convites.length).toBeGreaterThan(0);
    expect(r.convites.every((c) => grupoDe.get(c.customer_id as string) === "teste")).toBe(true);
    expect(r.elegiveis.some((e) => e.grupo === "controle")).toBe(true);
  });

  it("gera os dois tipos de convite", () => {
    const tipos = new Set(r.elegiveis.map((e) => e.tipo));
    expect(tipos).toEqual(new Set(["primeira_visita", "volta"]));
  });

  it("o 2 por 1 só sai com convite de primeira visita, no horário tranquilo, uma vez por cliente", () => {
    const dois = r.usos.filter((u) => u.tipo === "dois_por_um");
    expect(dois.length).toBeGreaterThan(0);
    const clientes = new Set<string>();
    for (const u of dois) {
      const c = checkin.get(u.checkin_id as string)!;
      const conv = r.convites.find((x) => x.id === c.invite_id)!;
      expect(conv.tipo).toBe("primeira_visita");
      expect(conv.salvo_em).not.toBeNull();
      expect(c.em_horario_ocioso).toBe(true);
      const k = `${u.customer_id}|${u.restaurant_id}`;
      expect(clientes.has(k)).toBe(false);
      clientes.add(k);
    }
  });

  it("toda cortesia é de um check-in no horário tranquilo", () => {
    for (const u of r.usos.filter((u) => u.tipo === "cortesia")) expect(checkin.get(u.checkin_id as string)!.em_horario_ocioso).toBe(true);
  });

  it("cada check-in rende no máximo um selo por dia, e cada selo aponta para uma cartela", () => {
    const cartelas = new Set([...dados.cartelas.map((c) => (c as { id: string }).id), ...r.cartelas.map((c) => c.id as string)]);
    for (const s of r.selos) expect(cartelas.has(s.stamp_card_id as string)).toBe(true);
    expect(new Set(r.selos.map((s) => s.checkin_id)).size).toBe(r.selos.length);
  });

  it("nada acontece depois de agora e tudo é marcado como simulado", () => {
    for (const l of [...r.checkins, ...r.pedidosNovos]) expect(new Date(String(l.criado_em)).getTime()).toBeLessThanOrEqual(agora.getTime());
    expect([...r.elegiveis, ...r.convites, ...r.checkins, ...r.usos, ...r.selos, ...r.cartelas].every((l) => l.simulado === true)).toBe(true);
  });

  it("é previsível: a mesma entrada gera o mesmo resultado", () => {
    expect(simular(entrada)).toEqual(r);
  });

  it("marca como suspeito o 4º check-in do mesmo aparelho no dia", () => {
    expect(r.checkins.filter((c) => c.suspeito).length).toBe(1);
  });
});
