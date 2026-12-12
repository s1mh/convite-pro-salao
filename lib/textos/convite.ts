// Texto padrão do convite (seção 7.3): usado quando a IA falha ou está fora do ar.
// Só usa dados já validados pelas regras. Tom do app: nomeia, não explica; sem pressão
// e sem "vimos que você pede toda semana". Título até 40 caracteres, texto até 120.
import { faixaHoras, listaDias } from "@/lib/formato";

export type DadosConvite = {
  primeiroNome: string;
  tipo: "primeira_visita" | "volta";
  pratoFavorito: string; // nome do item do cardápio, ex.: "Lasanha à bolonhesa"
  bonus: { tipo: "cortesia"; item: string } | { tipo: "selo_dobro" };
  dias: number[];
  horaInicio: number;
  horaFim: number;
  faltamSelos: number | null; // só no convite de volta
};

export const LIMITES_CONVITE = { titulo: 40, texto: 120 };

// "Lasanha à bolonhesa" vira "lasanha".
const nomeCurto = (item: string) => item.split(/\s+(?:à|ao|de|da|do|com)\s+/i)[0].toLowerCase();
const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function frase(partes: string[], limite: number) {
  // Junta as frases enquanto couberem; a primeira sempre entra.
  let texto = partes[0];
  for (const p of partes.slice(1)) if ((texto + " " + p).length <= limite) texto += " " + p;
  return texto.slice(0, limite);
}

export function textoPadraoConvite(d: DadosConvite) {
  const quando = `${maiuscula(listaDias(d.dias))}, das ${faixaHoras(d.horaInicio, d.horaFim)}`;
  const bonus = d.bonus.tipo === "cortesia" ? `cortesia de ${nomeCurto(d.bonus.item)}` : "selo em dobro";

  if (d.tipo === "volta") {
    const n = d.faltamSelos ?? 0;
    const titulo = n > 0 ? `Faltam ${n} selo${n > 1 ? "s" : ""} na sua cartela` : "Sua cartela te espera";
    return { titulo: titulo.slice(0, LIMITES_CONVITE.titulo), texto: frase([`${quando}, ${bonus}.`], LIMITES_CONVITE.texto) };
  }

  // Sem artigo ("sua", "seu"): o código não adivinha o gênero do prato.
  const tituloLongo = `${maiuscula(nomeCurto(d.pratoFavorito))} na mesa do salão`;
  const titulo = tituloLongo.length <= LIMITES_CONVITE.titulo ? tituloLongo : "Agora na mesa do salão";
  return {
    titulo,
    texto: frase(["2 por 1 na primeira visita ao salão.", `${quando}, ${bonus}.`], LIMITES_CONVITE.texto),
  };
}
