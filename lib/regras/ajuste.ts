// Ajuste sugerido pela IA no resumo da semana. A IA escolhe um ajuste de uma lista
// fechada e estima o efeito. O código aplica o ajuste na campanha, confere com as
// mesmas regras do copiloto (trava de margem, horário tranquilo) e confere se a
// estimativa é plausível. Nada vai ao ar sem a aprovação do restaurante.
import { validarCampanha, type CampanhaEditavel } from "./campanha";
import { REGRAS } from "./config";
import { NOMES_DIAS } from "./horario";
import type { Financeiro, ItemCardapio, Ocupacao } from "./tipos";

export type Ajuste =
  | { tipo: "selos"; selos: number }
  | { tipo: "limite_convites"; valor: number }
  | { tipo: "teto_beneficios"; valor: number }
  | { tipo: "bonus"; bonus_tipo: "cortesia" | "selo_dobro"; bonus_item: string | null }
  | { tipo: "dias"; dias: number[] }
  | { tipo: "nenhum" };

export const METRICAS = {
  taxa_primeira_visita: { nome: "Taxa de primeira visita", formato: "pct" },
  segunda_visita: { nome: "Segunda visita", formato: "pct" },
  horario_tranquilo: { nome: "Visitas no horário tranquilo", formato: "pct" },
  custo_por_visita: { nome: "Custo por visita a mais", formato: "reais" },
  visitas_a_mais: { nome: "Visitas a mais", formato: "numero" },
} as const;
export type Metrica = keyof typeof METRICAS;
export type Estimativa = { metrica: Metrica; de: number; para: number };

export function aplicarAjuste(c: CampanhaEditavel, a: Ajuste): CampanhaEditavel {
  switch (a.tipo) {
    case "selos":
      return { ...c, selos_cartela: a.selos };
    case "limite_convites":
      return { ...c, limite_diario: a.valor };
    case "teto_beneficios":
      return { ...c, teto_diario: a.valor };
    case "bonus":
      return { ...c, bonus_tipo: a.bonus_tipo, bonus_item: a.bonus_tipo === "cortesia" ? a.bonus_item : null };
    case "dias":
      return { ...c, dias: [...new Set(a.dias)].sort((x, y) => x - y) };
    case "nenhum":
      return c;
  }
}

// Frase curta para a tela: "Cartela de 5 para 4 selos".
export function descreverAjuste(c: CampanhaEditavel, a: Ajuste, cardapio: ItemCardapio[]) {
  const nome = (id: string | null) => cardapio.find((i) => i.id === id)?.nome.toLowerCase() ?? "item";
  const dias = (d: number[]) => d.map((x) => NOMES_DIAS[x]).join(", ");
  switch (a.tipo) {
    case "selos":
      return `Cartela de ${c.selos_cartela} para ${a.selos} selos`;
    case "limite_convites":
      return `Limite de convites por dia de ${c.limite_diario} para ${a.valor}`;
    case "teto_beneficios":
      return `Limite de benefícios usados por dia de ${c.teto_diario} para ${a.valor}`;
    case "bonus":
      return a.bonus_tipo === "cortesia" ? `Bônus do horário tranquilo: cortesia de ${nome(a.bonus_item)}` : "Bônus do horário tranquilo: selo em dobro";
    case "dias":
      return `Dias do convite: de ${dias(c.dias)} para ${dias(aplicarAjuste(c, a).dias)}`;
    case "nenhum":
      return "Manter a campanha como está";
  }
}

// Confere o ajuste: muda alguma coisa, dentro dos limites, e a campanha que sai dele
// passa em todas as regras do copiloto. Devolve a lista de problemas (vazia = ok).
export function conferirAjuste(c: CampanhaEditavel, a: Ajuste, ocupacoes: Ocupacao[], cardapio: ItemCardapio[], f: Financeiro) {
  const R = REGRAS.ajuste;
  if (a.tipo === "nenhum") return [];
  const problemas: string[] = [];
  const nova = aplicarAjuste(c, a);
  if (JSON.stringify(nova) === JSON.stringify(c)) problemas.push("O ajuste não muda nada na campanha");
  const dentroDoFator = (atual: number, novo: number) => novo >= Math.ceil(atual / R.fatorMaxLimite) && novo <= atual * R.fatorMaxLimite;
  if (a.tipo === "selos" && Math.abs(a.selos - c.selos_cartela) > R.passoMaxSelos) problemas.push(`A cartela muda no máximo ${R.passoMaxSelos} selos de uma vez`);
  if (a.tipo === "limite_convites" && !dentroDoFator(c.limite_diario, a.valor)) problemas.push("O limite de convites muda no máximo para o dobro ou a metade");
  if (a.tipo === "teto_beneficios" && !dentroDoFator(c.teto_diario, a.valor)) problemas.push("O limite de benefícios muda no máximo para o dobro ou a metade");
  if (a.tipo === "dias") {
    const antes = new Set(c.dias);
    const depois = new Set(nova.dias);
    const diferenca = [...antes].filter((d) => !depois.has(d)).length + [...depois].filter((d) => !antes.has(d)).length;
    if (diferenca !== 1) problemas.push("O ajuste de dias inclui ou tira um dia só");
  }
  const validacao = validarCampanha(nova, ocupacoes, cardapio, f);
  for (const v of validacao.verificacoes) if (!v.ok) problemas.push(v.detalhe);
  return problemas;
}

// A estimativa da IA é um palpite, não um fato. O código só confere se é plausível:
// dentro da escala da métrica e sem saltos grandes demais para um ajuste só.
export function conferirEstimativa(e: Estimativa) {
  const R = REGRAS.ajuste;
  const formato = METRICAS[e.metrica].formato;
  const problemas: string[] = [];
  if (!Number.isFinite(e.para)) return ["A estimativa não tem número"];
  if (formato === "pct") {
    if (e.para < 0 || e.para > 1) problemas.push("A estimativa de taxa precisa ficar entre 0% e 100%");
    if (Math.abs(e.para - e.de) > R.variacaoMaxTaxa + 1e-9) problemas.push(`Estimativa de ${METRICAS[e.metrica].nome.toLowerCase()} muda mais de ${Math.round(R.variacaoMaxTaxa * 100)} pontos: não é plausível para um ajuste só`);
  } else if (formato === "reais") {
    if (e.para <= 0) problemas.push("A estimativa de custo precisa ser maior que zero");
    if (e.de > 0 && Math.abs(e.para - e.de) / e.de > R.variacaoMaxCusto + 1e-9) problemas.push(`Estimativa de custo muda mais de ${Math.round(R.variacaoMaxCusto * 100)}%: não é plausível para um ajuste só`);
  } else if (Math.abs(e.para - e.de) > R.variacaoMaxVisitas) {
    problemas.push(`Estimativa de visitas a mais muda mais de ${R.variacaoMaxVisitas}: não é plausível para um ajuste só`);
  }
  return problemas;
}
