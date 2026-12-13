// 7.4 Resumo semanal (v4). A IA explica os números que o código calculou, escolhe um
// ajuste de uma lista fechada e estima o efeito. O código confere o ajuste com as regras
// do copiloto e a estimativa com limites de plausibilidade (lib/regras/ajuste.ts).
import "server-only";
import { z } from "zod";
import { faixaHoras, listaDias, reais } from "@/lib/formato";
import { conferirAjuste, conferirEstimativa, descreverAjuste, METRICAS, type Ajuste, type Estimativa, type Metrica } from "@/lib/regras/ajuste";
import type { CampanhaEditavel } from "@/lib/regras/campanha";
import { REGRAS } from "@/lib/regras/config";
import { NOMES_DIAS, validarHorariosCampanha } from "@/lib/regras/horario";
import type { Financeiro, ItemCardapio, Ocupacao } from "@/lib/regras/tipos";
import { conferirNumeros, contarFrases } from "./conferir";
import { chamarIA } from "./executar";

export const VERSAO_RESUMO = "v4";

const inteiro = z.number().int();
const esquemaAjuste = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("selos"), selos: inteiro }),
  z.object({ tipo: z.literal("limite_convites"), valor: inteiro }),
  z.object({ tipo: z.literal("teto_beneficios"), valor: inteiro }),
  z.object({ tipo: z.literal("bonus"), bonus_tipo: z.enum(["cortesia", "selo_dobro"]), bonus_item: z.string().max(80).nullable().default(null) }),
  z.object({ tipo: z.literal("dias"), dias: z.array(inteiro.min(0).max(6)).min(1).max(7) }),
  z.object({ tipo: z.literal("nenhum") }),
]);
const esquema = z.object({
  resumo: z.string().min(10).max(500),
  ajuste: esquemaAjuste,
  motivo: z.string().min(5).max(250),
  estimativa: z.object({ metrica: z.enum(Object.keys(METRICAS) as [Metrica, ...Metrica[]]), para: z.number() }).nullable(),
});
type Resposta = z.infer<typeof esquema>;

export type Numero = { rotulo: string; valor: number; formato?: "reais" | "pct" };
export type NomesCampanha = { prato: string; bonus: string; premio: string }; // de nomesDaCampanha
export type ResumoSemana = {
  resumo: string;
  ajuste: Ajuste;
  descricao: string; // "Cartela de 5 para 4 selos", escrito pelo código
  motivo: string;
  estimativa: Estimativa | null; // "de" vem do código; "para" é o palpite da IA
  usouFallback: boolean;
  problemas: string[];
  versao: string;
};

const mostrar = (n: Numero) => (n.formato === "reais" ? reais(n.valor) : n.formato === "pct" ? `${Math.round(n.valor * 100)}%` : String(n.valor));

export function resumoPadrao(numeros: Numero[], semanas = 4): Resposta {
  const linhas = numeros.slice(0, 3).map((n) => `${n.rotulo.toLowerCase()}: ${mostrar(n)}`);
  return {
    resumo: `Nas últimas ${semanas} semanas, ${linhas.join("; ")}.`,
    ajuste: { tipo: "nenhum" },
    motivo: "Deixe a campanha rodar mais alguns dias antes de mudar as ofertas.",
    estimativa: null,
  };
}

export function descreverCampanha(c: CampanhaEditavel, nomes: NomesCampanha) {
  return `${listaDias(c.dias)}, das ${faixaHoras(c.hora_inicio, c.hora_fim)}: 2 por 1 em ${nomes.prato} na primeira visita, ${nomes.bonus} no horário tranquilo, cartela de ${c.selos_cartela} selos com ${nomes.premio} de prêmio, até ${c.limite_diario} convites por dia e até ${c.teto_diario} benefícios usados por dia`;
}

type Entrada = {
  nome: string;
  campanha: CampanhaEditavel;
  nomes: NomesCampanha;
  numeros: Numero[];
  metricas: Record<Metrica, number | null>; // valor atual de cada métrica, calculado pelo código
  periodo: { semanas: number; simulado: boolean };
  ocupacoes: Ocupacao[];
  cardapio: ItemCardapio[];
  financeiro: Financeiro;
  simularFalha?: boolean;
};

export async function resumirSemana(e: Entrada): Promise<ResumoSemana> {
  const c = e.campanha;
  const R = REGRAS.ajuste;
  const cortesias = e.cardapio.filter((i) => i.categoria !== "prato" && i.preco_salao !== null);
  const diasTranquilos = [0, 1, 2, 3, 4, 5, 6].filter((d) => validarHorariosCampanha({ dias: [d], hora_inicio: c.hora_inicio, hora_fim: c.hora_fim }, e.ocupacoes).ok);
  const metricas = (Object.keys(METRICAS) as Metrica[]).filter((m) => e.metricas[m] !== null);

  const permitidos = (x: Resposta) => [
    ...e.numeros.map((n) => n.valor),
    c.hora_inicio, c.hora_fim, c.limite_diario, c.teto_diario, c.selos_cartela,
    1, 2, 7, 30, e.periodo.semanas, e.periodo.semanas * 7,
    ...("selos" in x.ajuste ? [x.ajuste.selos] : []),
    ...("valor" in x.ajuste ? [x.ajuste.valor] : []),
    ...(x.estimativa ? [x.estimativa.para] : []),
  ];

  const r = await chamarIA({
    tipo: "resumo",
    versao: VERSAO_RESUMO,
    campos: {
      nome: e.nome,
      periodo: `Últimas ${e.periodo.semanas} semanas${e.periodo.simulado ? ". Dados simulados (protótipo), não são clientes reais." : ""}`,
      campanha: descreverCampanha(c, e.nomes),
      numeros: e.numeros.map((n) => `${n.rotulo}: ${mostrar(n)}`).join("\n"),
      ajustes: [
        `{"tipo": "selos", "selos": N}: muda a cartela de ${c.selos_cartela} selos para N (de 3 a 10, no máximo ${R.passoMaxSelos} a mais ou a menos).`,
        `{"tipo": "limite_convites", "valor": N}: muda o limite de ${c.limite_diario} convites por dia (no máximo o dobro ou a metade).`,
        `{"tipo": "teto_beneficios", "valor": N}: muda o limite de ${c.teto_diario} benefícios usados por dia (no máximo o dobro ou a metade).`,
        `{"tipo": "bonus", "bonus_tipo": "cortesia", "bonus_item": "id"} ou {"tipo": "bonus", "bonus_tipo": "selo_dobro", "bonus_item": null}: troca o bônus do horário tranquilo (hoje: ${e.nomes.bonus}).`,
        `{"tipo": "dias", "dias": [números de 0 a 6, 0 = domingo]}: inclui ou tira UM dia do convite (hoje: ${listaDias(c.dias)}).`,
        `{"tipo": "nenhum"}: manter a campanha.`,
      ].join("\n"),
      cortesias: cortesias.map((i) => `${i.id}: ${i.nome} (custo ${reais(i.custo)})`).join("\n"),
      dias: diasTranquilos.map((d) => `${d} = ${NOMES_DIAS[d]}`).join(", ") || "nenhum",
      metricas: metricas.map((m) => `${m}: ${METRICAS[m].nome}, hoje ${METRICAS[m].formato === "pct" ? `${Math.round(e.metricas[m]! * 100)}%` : METRICAS[m].formato === "reais" ? reais(e.metricas[m]!) : e.metricas[m]}`).join("\n"),
    },
    esquema,
    maxTokens: 700,
    conferir: (x) => {
      const texto = `${x.resumo} ${x.motivo}`;
      const problemas = [
        ...conferirNumeros(texto, permitidos(x)),
        ...(contarFrases(x.resumo) > 3 ? ["Resumo com mais de 3 frases"] : []),
        ...(contarFrases(x.motivo) > 2 ? ["Motivo com mais de 2 frases"] : []),
        ...(/desconto/i.test(texto) ? ["Fala em desconto, que não existe no produto"] : []),
        ...conferirAjuste(c, x.ajuste, e.ocupacoes, e.cardapio, e.financeiro),
      ];
      if (x.ajuste.tipo === "nenhum") {
        if (x.estimativa) problemas.push("Sem ajuste, não há estimativa");
      } else if (!x.estimativa) {
        problemas.push("Falta a estimativa do efeito do ajuste");
      } else {
        const de = e.metricas[x.estimativa.metrica];
        if (de === null) problemas.push(`Não há valor atual de ${x.estimativa.metrica} para comparar`);
        else problemas.push(...conferirEstimativa({ metrica: x.estimativa.metrica, de, para: x.estimativa.para }));
      }
      return problemas;
    },
    padrao: () => resumoPadrao(e.numeros, e.periodo.semanas),
    simularFalha: e.simularFalha,
  });

  const x = r.resultado;
  const ajuste = x.ajuste as Ajuste;
  return {
    resumo: x.resumo,
    ajuste,
    descricao: descreverAjuste(c, ajuste, e.cardapio),
    motivo: x.motivo,
    estimativa: x.estimativa ? { metrica: x.estimativa.metrica, de: e.metricas[x.estimativa.metrica] ?? 0, para: x.estimativa.para } : null,
    usouFallback: r.usouFallback,
    problemas: r.problemas,
    versao: `resumo.${VERSAO_RESUMO}`,
  };
}

