// 6.6 Grupo de controle: cada cliente é sorteado uma vez, 80% teste e 20% controle.
import { REGRAS } from "./config";

export type Grupo = "teste" | "controle";

// sorteio: um número de 0 a 1 (o seed usa um sorteio com semente fixa).
export function sortearGrupo(sorteio: number): Grupo {
  return sorteio < REGRAS.grupos.percentualTeste ? "teste" : "controle";
}

// Grupo de controle nunca recebe convite, mas continua sendo medido.
export function podeReceberConvite(grupo: Grupo) {
  return grupo === "teste";
}
