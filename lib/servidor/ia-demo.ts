// Botão "Simular IA fora do ar" dos bastidores: liga um cookie que vale até desligar.
// Fora de uma requisição (seed, simulador), não há cookie: a IA segue normal.
import "server-only";
import { cookies } from "next/headers";
import { COOKIE_IA_FORA } from "@/lib/demo/cenarios";

export async function iaForaDoAr() {
  try {
    return (await cookies()).get(COOKIE_IA_FORA)?.value === "1";
  } catch {
    return false;
  }
}
