// Relógio da demo: permite simular dia e hora (por exemplo, terça 19h).
// Quando não há relógio simulado, vale a hora real. Todas as regras usam agora().
import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";

export const COOKIE_RELOGIO = "relogio_demo";

export async function relogioSimulado(): Promise<Date | null> {
  const valor = (await cookies()).get(COOKIE_RELOGIO)?.value;
  if (!valor) return null;
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? null : data;
}

export async function agora(): Promise<Date> {
  const simulado = await relogioSimulado();
  if (simulado) return simulado;
  await io(); // avisa o Next que a hora muda a cada pedido (não pode ir para o cache)
  return new Date();
}
