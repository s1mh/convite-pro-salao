// Um Lucas por visitante. No link público, vários avaliadores testam ao mesmo tempo.
// Se todos usassem o mesmo Lucas, a regra de "um convite a cada 7 dias" e a de
// "um uso por campanha" bloqueariam o convite de quem chegasse depois do primeiro.
// Por isso, cada visitante ganha uma cópia do Lucas do seed, com o mesmo histórico.
import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { CLIENTE_DEMO } from "./dados";
import { db, ou } from "./supabase";

const COOKIE_VISITANTE = "visitante"; // criado pelo proxy.ts
export const PREFIXO_VISITANTE = "cli_v_";
const DIA_MS = 86400000;

export async function idVisitante(): Promise<string | null> {
  const v = (await cookies()).get(COOKIE_VISITANTE)?.value ?? "";
  return /^[a-z0-9]{16}$/.test(v) ? v : null;
}

// O id do Lucas deste visitante. Cria a cópia na primeira vez.
export const clienteDemo = cache(async (): Promise<string> => {
  const visitante = await idVisitante();
  if (!visitante) return CLIENTE_DEMO;
  const id = PREFIXO_VISITANTE + visitante;
  const existe = ou(await db().from("customers").select("id").eq("id", id).maybeSingle(), "cliente do visitante");
  if (!existe) await copiarLucas(id, visitante);
  return id;
});

async function copiarLucas(id: string, visitante: string) {
  const lucas = ou(await db().from("customers").select("*").eq("id", CLIENTE_DEMO).maybeSingle(), "Lucas do seed") as Record<string, unknown> | null;
  if (!lucas) throw new Error("Lucas não encontrado. Rode o seed.");
  // Se duas páginas abrirem juntas, só uma cria a cópia (ignoreDuplicates).
  const criado = ou(
    await db()
      .from("customers")
      .upsert({ ...lucas, id, grupo: "teste", device_id: `disp_v_${visitante}` }, { onConflict: "id", ignoreDuplicates: true })
      .select("id"),
    "copiar Lucas",
  ) as unknown[];
  if (!criado.length) return;

  const pedidos = ou(
    await db().from("delivery_orders").select("*").eq("customer_id", CLIENTE_DEMO).eq("status", "entregue").order("criado_em"),
    "pedidos do Lucas",
  ) as Record<string, unknown>[];
  if (!pedidos.length) return;
  // Move o histórico para que o último pedido tenha sido há 5 dias, mesmo que o seed seja antigo.
  const ultimo = new Date(String(pedidos.at(-1)!.criado_em)).getTime();
  const desloca = Math.max(0, Date.now() - 5 * DIA_MS - ultimo);
  const copias = pedidos.map((p) => {
    const copia: Record<string, unknown> = { ...p, customer_id: id, criado_em: new Date(new Date(String(p.criado_em)).getTime() + desloca).toISOString() };
    delete copia.id; // o banco cria um id novo
    return copia;
  });
  const { error } = await db().from("delivery_orders").insert(copias);
  if (error) {
    // Sem os pedidos a cópia não serve: apaga para tentar de novo na próxima visita.
    await db().from("customers").delete().eq("id", id);
    throw new Error(`Falha ao copiar pedidos do Lucas: ${error.message}`);
  }
}
