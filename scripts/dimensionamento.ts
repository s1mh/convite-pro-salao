// Imprime a conta do dimensionamento (lib/regras/dimensionamento.ts). Uso: npm run dimensionar
import { BRIEFING, dimensionar, PREMISSAS, RESTAURANTES_POR_CLIENTE, type Cenario } from "../lib/regras/dimensionamento";

const mil = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2).replace(".", ",")} mi` : `${Math.round(n / 1000)} mil`);
const cenarios: Cenario[] = ["conservador", "base", "otimista"];
const r = Object.fromEntries(cenarios.map((c) => [c, dimensionar(c)])) as Record<Cenario, ReturnType<typeof dimensionar>>;

console.log(`| Etapa | Conservador | Base | Otimista |\n| --- | --- | --- | --- |`);
console.log(`| Usuários do iFood (briefing) | ${mil(BRIEFING.usuariosIfood)} | ${mil(BRIEFING.usuariosIfood)} | ${mil(BRIEFING.usuariosIfood)} |`);
console.log(`| Restaurantes de sempre por cliente | ${cenarios.map((c) => RESTAURANTES_POR_CLIENTE[c]).join(" | ")} |`);
Object.values(PREMISSAS).forEach((p, i) =>
  console.log(`| ${p.nome} | ${cenarios.map((c) => `${Math.round(r[c].etapas[i].taxa * 100)}% → ${mil(r[c].etapas[i].pessoas)}`).join(" | ")} |`),
);
console.log(`| **Usuários ativos a mais por ano** | ${cenarios.map((c) => `**${mil(r[c].novosAtivosAno)}**`).join(" | ")} |`);
console.log(`| Parte da lacuna de 2,5 mi em 2 anos | ${cenarios.map((c) => `${Math.round(r[c].parteDaLacunaEmDoisAnos * 100)}%`).join(" | ")} |`);
