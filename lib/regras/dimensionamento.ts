// Dimensionamento: quantos usuários ativos a mais o Convite pro Salão pode levar ao
// Comer Fora por ano, contra a meta de 2,5 mi para 5 mi (segundo o briefing).
// Conta de funil, de cima para baixo. Cada premissa tem três valores (conservador, base,
// otimista) e uma fonte. Mude aqui e rode `npm run dimensionar`.

export type Cenario = "conservador" | "base" | "otimista";
type Premissa = { nome: string; valores: Record<Cenario, number>; fonte: string };

export const BRIEFING = { usuariosIfood: 65_000_000, ativosHoje: 2_500_000, meta2028: 5_000_000 };

export const PREMISSAS = {
  recorrentes: {
    nome: "Pedem do mesmo restaurante 2 ou mais vezes em 60 dias",
    valores: { conservador: 0.25, base: 0.35, otimista: 0.45 },
    fonte: "Premissa nossa (sem dado público). É a regra 6.2 aplicada à base do iFood.",
  },
  restauranteNoComerFora: {
    nome: "Pelo menos um desses restaurantes tem salão, está no Comer Fora e tem campanha",
    valores: { conservador: 0.1, base: 0.15, otimista: 0.25 }, // chance de CADA restaurante; a conta usa a de pelo menos um
    fonte: "Briefing: só 25% dos 400 mil parceiros têm salão (75% só delivery). Desses, uma parte está no Comer Fora. Cada restaurante convida os próprios clientes, e o cliente costuma ter mais de um restaurante de sempre.",
  },
  perto: {
    nome: "Mora a até 3 km do restaurante",
    valores: { conservador: 0.5, base: 0.6, otimista: 0.7 },
    fonte: "Premissa nossa: o delivery já concentra pedidos perto de casa.",
  },
  naoUsaComerFora: {
    nome: "Ainda não usa o Comer Fora",
    valores: { conservador: 0.96, base: 0.96, otimista: 0.96 },
    fonte: "Briefing: 2,5 mi de 65 mi usam hoje (cerca de 4%).",
  },
  primeiraVisitaAno: {
    nome: "Visitas a mais em 12 meses (com convite, menos o controle)",
    valores: { conservador: 0.08, base: 0.15, otimista: 0.25 },
    fonte: "O simulador usa 12 pontos em 30 dias (30% salvam × 40% visitam, menos 3% espontâneos). Em 12 meses o cliente recebe mais de um convite, mas cansa.",
  },
  continuaAtivo: {
    nome: "Continua ativo depois da primeira visita",
    valores: { conservador: 0.3, base: 0.45, otimista: 0.63 },
    fonte: "Simulador: 25% voltam. iFood, via imprensa: 63% de quem usou no Rio voltou em menos de um mês.",
  },
} satisfies Record<string, Premissa>;

// Quantos restaurantes de sempre cada cliente recorrente tem. Cada um é uma chance de convite:
// a chance de pelo menos um estar no Comer Fora é 1 − (1 − p)^n.
export const RESTAURANTES_POR_CLIENTE: Record<Cenario, number> = { conservador: 1, base: 2, otimista: 2 };
export const peloMenosUm = (p: number, n: number) => 1 - (1 - p) ** n;

export type Etapa = { nome: string; taxa: number; pessoas: number };

export function dimensionar(c: Cenario, p = PREMISSAS, base = BRIEFING.usuariosIfood, n = RESTAURANTES_POR_CLIENTE[c]) {
  let pessoas = base;
  const etapas: Etapa[] = [];
  for (const [chave, premissa] of Object.entries(p)) {
    const taxa = chave === "restauranteNoComerFora" ? peloMenosUm(premissa.valores[c], n) : premissa.valores[c];
    pessoas *= taxa;
    etapas.push({ nome: premissa.nome, taxa, pessoas: Math.round(pessoas) });
  }
  const lacuna = BRIEFING.meta2028 - BRIEFING.ativosHoje;
  const elegiveis = etapas[3].pessoas; // quem pode receber o convite
  const novosAtivosAno = Math.round(pessoas);
  return { etapas, elegiveis, novosAtivosAno, lacuna, parteDaLacunaEmDoisAnos: (2 * novosAtivosAno) / lacuna };
}
