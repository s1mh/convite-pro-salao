"use server";
// Ações do modo demo: simular 4 semanas e resetar os dados. Abertas no link público,
// com limite de vezes por hora (REGRAS.limites).
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { mensagemLimite, permitido } from "@/lib/servidor/limite";
import { COOKIE_RELOGIO } from "@/lib/servidor/relogio";
import { resetarDados, simularQuatroSemanas } from "@/lib/servidor/simulacao";

type Resposta = { ok: true; mensagem: string } | { ok: false; mensagem: string };

// Simula as 4 semanas que terminam agora (hora real). O painel de resultados também usa
// a hora real: o relógio da demo serve para testar o check-in, não para mover os resultados.
export async function simularDemo(): Promise<Resposta> {
  if (!(await permitido("simular"))) return { ok: false, mensagem: mensagemLimite("simular") };
  const r = await simularQuatroSemanas(new Date());
  refresh();
  return { ok: true, mensagem: `Pronto: ${r.campanhas} campanhas, ${r.convites} convites, ${r.checkins} check-ins e ${r.usos} descontos simulados.` };
}

// Volta tudo ao estado do seed e já simula de novo, para o painel nunca ficar vazio.
export async function resetarDemo(): Promise<Resposta> {
  if (!(await permitido("resetar"))) return { ok: false, mensagem: mensagemLimite("resetar") };
  await resetarDados();
  (await cookies()).delete(COOKIE_RELOGIO);
  await simularQuatroSemanas(new Date());
  refresh();
  return { ok: true, mensagem: "Dados de volta ao início, com 4 semanas simuladas. O relógio voltou para a hora real." };
}
