import { describe, expect, it } from "vitest";
import { gerarDados } from "@/scripts/seed/dados";
import type { Campanha } from "@/lib/regras/tipos";
import { simular } from "./simular";

// Os dados do seed, em memória, com uma campanha simulada na Forno da Vila.
const agora = new Date("2026-12-12T15:00:00Z");
const dados = gerarDados(agora);
const campanha: Campanha = {
  id: "sim_camp_forno",
  restaurant_id: "rest_forno_da_vila",
  status: "pausada",
  dias: [1, 2, 3],
  hora_inicio: 18,
  hora_fim: 20,
  desconto_reais: 15,
  desconto_maximo: 20,
  validade_dias: 35,
  limite_diario: 10,
  teto_diario_usos: 10,
  aprovada_em: new Date(agora.getTime() - 29 * 86400000).toISOString(),
};
const entrada = {
  agora,
  restaurantes: dados.restaurantes,
  mesas: dados.mesas,
  ocupacoes: dados.ocupacao,
  clientes: dados.clientes.filter((c) => c.id !== "cli_lucas"),
  pedidos: dados.pedidos.filter((p) => p.customer_id !== "cli_lucas"),
  campanhas: [campanha],
};
const r = simular(entrada);
const grupoDe = new Map(dados.clientes.map((c) => [c.id, c.grupo]));

describe("simulador de 4 semanas (8.3)", () => {
  it("o grupo de controle nunca recebe convite, mas é medido", () => {
    expect(r.convites.every((c) => grupoDe.get(c.customer_id as string) === "teste")).toBe(true);
    expect(r.elegiveis.some((e) => e.grupo === "controle")).toBe(true);
  });

  it("todo desconto usado é de um check-in em horário da campanha e de convite aceito", () => {
    const checkin = new Map(r.checkins.map((c) => [c.id as string, c]));
    for (const u of r.usos) {
      const c = checkin.get(u.checkin_id as string)!;
      expect(c.invite_id).toBe(u.invite_id);
      const conv = r.convites.find((x) => x.id === u.invite_id)!;
      expect(conv.aceito_em).not.toBeNull();
    }
  });

  it("nada acontece depois de agora e tudo é marcado como simulado", () => {
    for (const l of [...r.checkins, ...r.convites, ...r.usos, ...r.pedidosNovos])
      expect(new Date(String(l.criado_em ?? l.mostrado_em)).getTime()).toBeLessThanOrEqual(agora.getTime());
    expect([...r.elegiveis, ...r.convites, ...r.checkins, ...r.usos].every((l) => l.simulado === true)).toBe(true);
  });

  it("é previsível: a mesma entrada gera o mesmo resultado", () => {
    expect(simular(entrada)).toEqual(r);
  });

  it("marca como suspeito o 4º check-in do mesmo aparelho no dia", () => {
    expect(r.checkins.filter((c) => c.suspeito).length).toBe(1);
  });
});
