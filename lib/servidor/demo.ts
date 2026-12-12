// Ajudas da demo usadas pelas telas e pelos atalhos dos bastidores.
import "server-only";
import { instanteLocal, momentoLocal } from "@/lib/regras/horario";

export const HORAS_ABERTO_DEMO = Array.from({ length: 13 }, (_, i) => 11 + i); // 11h a 23h

// Próximo dia da semana e hora a partir de um momento (fuso de São Paulo).
export function proximo(dia: number, hora: number, minuto: number, depoisDe: Date) {
  for (let d = 0; d <= 7; d++) {
    const m = momentoLocal(new Date(depoisDe.getTime() + d * 86400000));
    if (m.dia !== dia) continue;
    const quando = new Date(instanteLocal(m.data, hora).getTime() + minuto * 60000);
    if (quando > depoisDe) return quando;
  }
  return new Date(depoisDe.getTime() + 7 * 86400000);
}
