// Palavra do dia (antifraude opcional, como no iFood pra Comer Fora).
// O atendente fala a palavra ao cliente e ele digita no check-in. Prova que a pessoa
// está no salão: quem tem só a foto do QR, em casa, não sabe a palavra.
// A palavra muda todo dia e é diferente em cada restaurante. Ela sai de uma assinatura
// HMAC (restaurante + data) com o QR_SECRET, então não precisa ser guardada no banco.
import { createHmac } from "node:crypto";
import { momentoLocal } from "./horario";

export const PALAVRAS = [
  "abacaxi", "alecrim", "amora", "azeitona", "banana", "baunilha", "brigadeiro", "cacau",
  "caju", "canela", "cebola", "cenoura", "cereja", "coco", "cravo", "cuscuz",
  "farofa", "feijao", "figo", "goiaba", "jabuticaba", "laranja", "limao", "mandioca",
  "manga", "manjericao", "maracuja", "melancia", "milho", "morango", "oregano", "paçoca",
  "pamonha", "pequi", "pimenta", "pipoca", "pitanga", "quindim", "rapadura", "tapioca",
] as const;

// Minúsculas, sem acento e sem espaços nas pontas: "Limão " e "limao" valem igual.
export function normalizarPalavra(texto: string) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ç/gi, "c").trim().toLowerCase();
}

export function palavraDoDia(restauranteId: string, momento: Date, segredo: string) {
  if (!segredo) throw new Error("QR_SECRET não configurado");
  const { data } = momentoLocal(momento); // dia no fuso de São Paulo
  const hash = createHmac("sha256", segredo).update(`palavra:${restauranteId}:${data}`).digest();
  return PALAVRAS[hash.readUInt32BE(0) % PALAVRAS.length];
}

export function conferirPalavra(digitada: string, restauranteId: string, momento: Date, segredo: string) {
  const d = normalizarPalavra(digitada);
  return d.length > 0 && d === normalizarPalavra(palavraDoDia(restauranteId, momento, segredo));
}
