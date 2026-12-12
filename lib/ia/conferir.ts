// Conferência dos textos da IA (seção 7.2 e 13): todo valor em reais, porcentagem,
// dia ou horário precisa bater com a campanha aprovada. Funções puras, testadas.
import { NOMES_DIAS } from "@/lib/regras/horario";

const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const DIAS_SEM_ACENTO = NOMES_DIAS.map(semAcento); // domingo, segunda, terca ...

// "terça", "terca", "terças-feiras" -> 2
export function diaPorNome(nome: string): number | null {
  const base = semAcento(nome).replace(/-feiras?$/, "").replace(/s$/, "");
  const i = DIAS_SEM_ACENTO.indexOf(base);
  return i >= 0 ? i : null;
}

// "1.234,50" -> 1234.5 ; "15" -> 15 ; "1,2" -> 1.2
export function lerNumero(t: string) {
  return Number(t.replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
}

export type CampanhaConferida = {
  desconto: number;
  dias: number[];
  horaInicio: number;
  horaFim: number;
  distanciaKm?: number; // só no convite
};

const PROMOCOES_INVENTADAS = /\b(gr[aá]tis|gratuit[oa]s?|2\s*por\s*1|dobro|brinde|cortesia|rod[ií]zio|frete gr[aá]tis)\b/i;
const PRESSAO = /(última chance|ultima chance|corra|só hoje|so hoje|não perca|nao perca|apenas hoje|acaba hoje|vagas limitadas)/i;

export function conferirTexto(texto: string, c: CampanhaConferida, opcoes: { semPressao?: boolean } = {}) {
  const problemas: string[] = [];

  for (const m of texto.matchAll(/R\$\s?(\d[\d.]*(?:,\d{1,2})?)/g)) {
    if (Math.abs(lerNumero(m[1]) - c.desconto) > 0.005) problemas.push(`Valor ${m[0]} não é o desconto da campanha`);
  }
  for (const m of texto.matchAll(/(\d+(?:[.,]\d+)?)\s?%/g)) problemas.push(`Porcentagem ${m[0]} não existe na campanha`);

  const horasValidas = new Set([c.horaInicio, c.horaFim]);
  for (const m of texto.matchAll(/\b(\d{1,2})\s?(?:h\b|:\d{2}|horas?\b)/gi)) {
    if (!horasValidas.has(Number(m[1]))) problemas.push(`Horário ${m[0]} não é o da campanha`);
  }

  for (const m of texto.matchAll(/\b(domingos?|segundas?|ter[çc]as?|quartas?|quintas?|sextas?|s[áa]bados?)(-feiras?)?\b/gi)) {
    const dia = diaPorNome(m[0]);
    if (dia !== null && !c.dias.includes(dia)) problemas.push(`Dia "${m[0]}" não é da campanha`);
  }
  if (/fim de semana|final de semana|todos os dias|qualquer dia/i.test(texto)) problemas.push("Fala de dias que não são os da campanha");

  // Distância: só pode aparecer a do cliente.
  for (const m of texto.matchAll(/(\d+(?:[.,]\d+)?)\s?km\b/gi)) {
    if (c.distanciaKm === undefined || Math.abs(lerNumero(m[1]) - Math.round(c.distanciaKm * 10) / 10) > 0.05) problemas.push(`Distância ${m[0]} não confere`);
  }

  const promocao = texto.match(PROMOCOES_INVENTADAS);
  if (promocao) problemas.push(`Promoção que não existe: "${promocao[0]}"`);
  if (opcoes.semPressao) {
    const pressao = texto.match(PRESSAO);
    if (pressao) problemas.push(`Texto de pressão: "${pressao[0]}"`);
  }
  return problemas;
}

// Resumo e explicações: todo número citado precisa estar entre os números recebidos.
// Aceita o número como veio, em porcentagem (0,28 -> 28%) e arredondado.
export function conferirNumeros(texto: string, permitidos: number[]) {
  const aceitos = new Set<number>();
  for (const n of permitidos) {
    if (!Number.isFinite(n)) continue;
    for (const v of [n, n * 100, Math.abs(n), Math.abs(n * 100)]) { // "caiu 1%" para -0,01
      aceitos.add(Math.round(v * 100) / 100);
      aceitos.add(Math.round(v));
      aceitos.add(Math.round(v * 10) / 10);
    }
  }
  const problemas: string[] = [];
  for (const m of texto.matchAll(/\d[\d.]*(?:,\d+)?/g)) {
    const n = lerNumero(m[0]);
    if (!Number.isFinite(n)) continue;
    const ok = [n, Math.round(n), Math.round(n * 10) / 10, Math.round(n * 100) / 100].some((v) => aceitos.has(v));
    if (!ok) problemas.push(`O número ${m[0]} não está nos dados`);
  }
  return problemas;
}

export function contarFrases(texto: string) {
  return texto.split(/[.!?]+(?:\s|$)/).filter((f) => f.trim().length > 0).length;
}

// Materiais ficam no salão todos os dias: "hoje" ou "amanhã" viraria mentira fora dos dias da campanha.
export function usaDiaRelativo(texto: string) {
  return /(^|[^\p{L}])(hoje|amanh[ãa]|hj)(?![\p{L}])/iu.test(texto);
}
