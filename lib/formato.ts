// Formatação para a tela, sempre em português do Brasil.
import { momentoLocal, NOMES_DIAS } from "@/lib/regras/horario";

// Recibos e contas: sempre com centavos ("R$ 52,78").
export function centavos(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Texto corrido: sem centavos quando o valor é inteiro ("R$ 15").
export function reais(valor: number) {
  const inteiro = Math.abs(valor - Math.round(valor)) < 0.005;
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: inteiro ? 0 : 2,
    maximumFractionDigits: inteiro ? 0 : 2,
  });
}

export function km(valor: number) {
  return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;
}

// "terça e quarta", "terça, quarta e quinta"
export function listaDias(dias: number[]) {
  const nomes = [...dias].sort().map((d) => NOMES_DIAS[d]);
  if (nomes.length <= 1) return nomes.join("");
  return `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`;
}

export function faixaHoras(inicio: number, fim: number) {
  return `${inicio}h às ${fim}h`;
}

// "15/12"
export function dataCurta(momento: Date | string) {
  const [, mes, dia] = momentoLocal(new Date(momento)).data.split("-");
  return `${dia}/${mes}`;
}

// "19:42"
export function horaMinuto(momento: Date | string) {
  const m = momentoLocal(new Date(momento));
  return `${String(m.hora).padStart(2, "0")}:${String(m.minuto).padStart(2, "0")}`;
}

const SIGLAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export function siglaDia(dia: number) {
  return SIGLAS[dia];
}

// 0,124 vira "12%". Com sinal: -0,01 vira "−1,0%".
export function pct(valor: number | null, { sinal = false, casas = 0 } = {}) {
  if (valor === null || !Number.isFinite(valor)) return "–";
  const texto = Math.abs(valor * 100).toFixed(casas).replace(".", ",") + "%";
  if (!sinal) return (valor < 0 ? "−" : "") + texto;
  return (valor > 0 ? "+" : valor < 0 ? "−" : "") + texto;
}
