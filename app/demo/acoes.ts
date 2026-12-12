"use server";
// Ações do modo demo: simular 4 semanas e resetar os dados.
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { agora, COOKIE_RELOGIO } from "@/lib/servidor/relogio";
import { resetarDados, simularQuatroSemanas } from "@/lib/servidor/simulacao";

// Simula as 4 semanas que terminam na hora da demo (a do relógio, se ele estiver ligado),
// a mesma hora que o painel usa para calcular os resultados.
export async function simularDemo() {
  const r = await simularQuatroSemanas(await agora());
  refresh();
  return r;
}

// Volta tudo ao estado do seed: apaga pedidos, convites, check-ins e campanhas criadas na demo.
export async function resetarDemo() {
  await resetarDados();
  (await cookies()).delete(COOKIE_RELOGIO);
  refresh();
}
