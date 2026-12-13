// Um cliente por visitante e por cenário. No link público, vários avaliadores testam ao
// mesmo tempo: se todos usassem o mesmo Lucas, a regra de "um convite a cada 7 dias" e a de
// "um 2 por 1 por cliente" bloqueariam quem chegasse depois. Por isso, cada visitante ganha
// uma cópia do cliente do cenário (Lucas, Carla, Rafael, Bia), com o mesmo histórico.
import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { CENARIOS, lerCenario, type IdCenario } from "@/lib/demo/cenarios";
import { db, ou } from "./supabase";

const COOKIE_VISITANTE = "visitante"; // criado pelo proxy.ts
export const COOKIE_CENARIO = "cenario";
export const PREFIXO_VISITANTE = "cli_v_";
const SEMANA_MS = 7 * 24 * 60 * 60 * 1000;

export async function idVisitante(): Promise<string | null> {
  const v = (await cookies()).get(COOKIE_VISITANTE)?.value ?? "";
  return /^[a-z0-9]{16}$/.test(v) ? v : null;
}

export async function cenarioAtual(): Promise<IdCenario> {
  return lerCenario((await cookies()).get(COOKIE_CENARIO)?.value);
}

// O cliente do cenário atual para este visitante. Cria a cópia na primeira vez.
export const clienteDemo = cache(async (): Promise<string> => {
  const [visitante, cenario] = await Promise.all([idVisitante(), cenarioAtual()]);
  const base = CENARIOS[cenario].base;
  if (!visitante) return base;
  const id = `${PREFIXO_VISITANTE}${visitante}_${cenario}`;
  const existe = ou(await db().from("customers").select("id").eq("id", id).maybeSingle(), "cliente do visitante");
  if (!existe) await copiarCliente(base, id, `disp_v_${visitante}_${cenario}`);
  return id;
});

// Quanto andar as datas do seed para o histórico ficar perto de hoje. Anda em semanas
// inteiras, para manter o dia da semana (Lucas pede às sextas; Carla veio numa terça).
async function deslocamento() {
  const c = ou(await db().from("campaigns").select("aprovada_em").eq("id", "camp_nonna_rosa").maybeSingle(), "campanha do seed") as {
    aprovada_em: string;
  } | null;
  if (!c) return 0;
  const referencia = new Date(c.aprovada_em).getTime() + 70 * 24 * 60 * 60 * 1000; // o seed aprova a campanha 70 dias antes
  return Math.max(0, Math.floor((Date.now() - referencia) / SEMANA_MS)) * SEMANA_MS;
}

const andar = (iso: string | null, ms: number) => (iso ? new Date(new Date(iso).getTime() + ms).toISOString() : null);

async function copiarCliente(baseId: string, id: string, device: string) {
  const base = ou(await db().from("customers").select("*").eq("id", baseId).maybeSingle(), "cliente do seed") as Record<string, unknown> | null;
  if (!base) throw new Error("Cliente do cenário não encontrado. Os dados de exemplo precisam ser recriados.");
  // Se duas páginas abrirem juntas, só uma cria a cópia (ignoreDuplicates).
  const criado = ou(
    await db().from("customers").upsert({ ...base, id, device_id: device }, { onConflict: "id", ignoreDuplicates: true }).select("id"),
    "copiar cliente",
  ) as unknown[];
  if (!criado.length) return;

  try {
    const ms = await deslocamento();
    const novo = (velho: string) => `${velho}~${id}`;
    const ler = async (tabela: string) =>
      ou(await db().from(tabela).select("*").eq("customer_id", baseId), `${tabela} do seed`) as Record<string, unknown>[];
    const [pedidos, checkins, cartelas, selos, usos] = await Promise.all(
      ["delivery_orders", "checkins", "stamp_cards", "stamps", "benefit_uses"].map(ler),
    );
    const inserir = async (tabela: string, linhas: Record<string, unknown>[]) => {
      if (!linhas.length) return;
      const { error } = await db().from(tabela).insert(linhas);
      if (error) throw new Error(`${tabela}: ${error.message}`);
    };
    await inserir(
      "delivery_orders",
      pedidos.filter((p) => p.status === "entregue").map((p) => ({ ...p, id: novo(String(p.id)), customer_id: id, criado_em: andar(String(p.criado_em), ms) })),
    );
    await inserir(
      "stamp_cards",
      cartelas.map((c) => ({
        ...c, id: novo(String(c.id)), customer_id: id,
        criado_em: andar(String(c.criado_em), ms), valida_ate: andar(String(c.valida_ate), ms), concluida_em: andar(c.concluida_em as string | null, ms),
      })),
    );
    await inserir(
      "checkins",
      checkins.map((c) => ({ ...c, id: novo(String(c.id)), customer_id: id, device_id: device, invite_id: null, criado_em: andar(String(c.criado_em), ms) })),
    );
    await inserir(
      "stamps",
      selos.map((s) => ({
        ...s, id: novo(String(s.id)), customer_id: id, stamp_card_id: novo(String(s.stamp_card_id)), checkin_id: novo(String(s.checkin_id)),
        criado_em: andar(String(s.criado_em), ms),
      })),
    );
    await inserir(
      "benefit_uses",
      usos.map((u) => ({ ...u, id: novo(String(u.id)), customer_id: id, checkin_id: novo(String(u.checkin_id)), usado_em: andar(String(u.usado_em), ms) })),
    );
  } catch (e) {
    // Sem o histórico a cópia não serve: apaga para tentar de novo na próxima página.
    await db().from("customers").delete().eq("id", id);
    throw new Error(`Falha ao copiar o cliente do cenário: ${e instanceof Error ? e.message : e}`);
  }
}

// "Recomeçar minha demo": apaga as cópias deste visitante (todos os cenários) e as
// tentativas da palavra do dia. Pedidos, convites, check-ins e selos saem junto (cascade).
// manterCampanha: "Ver no celular do Lucas" recomeça o cliente, mas guarda a campanha que o
// visitante acabou de aprovar, que é justamente o que ele quer ver no celular.
export async function apagarCopiasDoVisitante(visitante: string, { manterCampanha = false } = {}) {
  const prefixo = `${PREFIXO_VISITANTE}${visitante}_`;
  ou(await db().from("customers").delete().like("id", `${prefixo}%`).select("id"), "apagar cópias do visitante");
  ou(await db().from("limites").delete().like("chave", `palavra:${prefixo}%`).select("chave"), "apagar tentativas");
  // A campanha que este visitante aprovou no copiloto (só ele via). Volta a valer a da casa.
  if (!manterCampanha) ou(await db().from("campaigns").delete().eq("visitante", visitante).select("id"), "apagar campanhas do visitante");
}
