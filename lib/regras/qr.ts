// 6.5 QR da mesa. Decisão do Samuel: QR fixo e impresso (não muda a cada minuto).
// O token é uma assinatura HMAC do id da mesa com o QR_SECRET: não dá para criar
// um QR válido para outra mesa ou outro restaurante sem o segredo.
import { createHmac, timingSafeEqual } from "node:crypto";
import { REGRAS } from "./config";

export function gerarTokenMesa(mesaId: string, segredo: string) {
  if (!segredo) throw new Error("QR_SECRET não configurado");
  return createHmac("sha256", segredo).update(`mesa:${mesaId}`).digest("base64url").slice(0, REGRAS.qr.tamanhoToken);
}

export function verificarTokenMesa(mesaId: string, token: string, segredo: string) {
  if (!segredo || !token) return false;
  const esperado = Buffer.from(gerarTokenMesa(mesaId, segredo));
  const recebido = Buffer.from(token);
  return esperado.length === recebido.length && timingSafeEqual(esperado, recebido);
}

// Caminho que o QR abre. A URL completa é montada com o endereço do site.
export function caminhoCheckin(mesaId: string, segredo: string) {
  return `/checkin/${encodeURIComponent(mesaId)}?t=${gerarTokenMesa(mesaId, segredo)}`;
}
