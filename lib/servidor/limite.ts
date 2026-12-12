// Limite de chamadas (Etapa 7): protege a conta da IA e o banco no link público.
// Cada ação conta por visitante (cookie), por IP e no total, numa janela de tempo.
import "server-only";
import { headers } from "next/headers";
import { REGRAS } from "@/lib/regras/config";
import { db } from "./supabase";
import { idVisitante } from "./visitante";

export type Acao = keyof typeof REGRAS.limites;

export async function permitido(acao: Acao): Promise<boolean> {
  const l = REGRAS.limites[acao];
  let visitante: string | null = null;
  let ip: string | null = null;
  try {
    visitante = await idVisitante();
    const h = await headers();
    ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip");
  } catch {
    return true; // fora de um pedido do navegador (scripts, testes): sem limite
  }
  const chaves: [string, number][] = [[`${acao}:total`, l.total]];
  if (visitante) chaves.push([`${acao}:v:${visitante}`, l.porVisitante]);
  if (ip) chaves.push([`${acao}:ip:${ip}`, l.porIp]);
  try {
    const respostas = await Promise.all(
      chaves.map(([chave, max]) => db().rpc("consumir_limite", { p_chave: chave, p_segundos: l.janelaSegundos, p_max: max })),
    );
    const erro = respostas.find((r) => r.error);
    if (erro) throw erro.error;
    return respostas.every((r) => r.data === true);
  } catch (e) {
    // Se o contador falhar, o produto continua funcionando.
    console.error("limite:", e instanceof Error ? e.message : e);
    return true;
  }
}

export function mensagemLimite(acao: Acao) {
  const minutos = Math.round(REGRAS.limites[acao].janelaSegundos / 60);
  return `Muitas tentativas seguidas. Espere ${minutos === 1 ? "1 minuto" : minutos >= 60 ? "1 hora" : `${minutos} minutos`} e tente de novo.`;
}
