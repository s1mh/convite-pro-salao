// 6.5 QR fixo do salão. Decisão do Samuel: um QR só por restaurante, impresso uma vez,
// igual em todos os displays (mesas e balcão), como o kit do Comer Fora. O token é uma
// assinatura HMAC do id do restaurante com o QR_SECRET: não dá para criar um QR válido
// para outro restaurante sem o segredo.
import { createHmac, timingSafeEqual } from "node:crypto";
import { REGRAS } from "./config";

export function gerarTokenQr(restauranteId: string, segredo: string) {
  if (!segredo) throw new Error("QR_SECRET não configurado");
  return createHmac("sha256", segredo).update(`restaurante:${restauranteId}`).digest("base64url").slice(0, REGRAS.qr.tamanhoToken);
}

export function verificarTokenQr(restauranteId: string, token: string, segredo: string) {
  if (!segredo || !token) return false;
  const esperado = Buffer.from(gerarTokenQr(restauranteId, segredo));
  const recebido = Buffer.from(token);
  return esperado.length === recebido.length && timingSafeEqual(esperado, recebido);
}

// Caminho que o QR abre. A URL completa é montada com o endereço do site.
export function caminhoCheckin(restauranteId: string, segredo: string) {
  return `/checkin/${encodeURIComponent(restauranteId)}?t=${gerarTokenQr(restauranteId, segredo)}`;
}
