// Recado do restaurante no tíquete do benefício (7.2). Até a IA escrever o da campanha
// (e o restaurante aprovar), vale este texto padrão.
export const LIMITE_RECADO = 140;
export function recadoPadrao(restaurante: string) {
  return `Que bom ter você aqui! Fique à vontade e bom apetite. Equipe ${restaurante}`.slice(0, LIMITE_RECADO);
}
