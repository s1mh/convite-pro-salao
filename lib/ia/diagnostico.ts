// 7.1 Diagnóstico e campanha sugerida (copiloto do restaurante).
// A IA analisa e sugere. O código confere cada hora contra a ocupação real
// e ajusta o desconto à margem (lib/regras). Nada vai ao ar sem aprovação.
import "server-only";
import { z } from "zod";
import { ajustarSugestao, type Financeiro } from "@/lib/regras/desconto";
import { faixasOciosas, validarHorariosCampanha, verificarFaixa, NOMES_DIAS } from "@/lib/regras/horario";
import { REGRAS } from "@/lib/regras/config";
import type { Ocupacao } from "@/lib/regras/tipos";
import { faixaHoras, listaDias, reais } from "@/lib/formato";
import type { Restaurante } from "@/lib/servidor/dados";
import { conferirNumeros, contarFrases, diaPorNome } from "./conferir";
import { chamarIA } from "./executar";

export const VERSAO_DIAGNOSTICO = "v1";

const esquema = z.object({
  faixas_ociosas: z
    .array(
      z.object({
        dia_semana: z.string(),
        hora_inicio: z.number().int().min(0).max(23),
        hora_fim: z.number().int().min(1).max(24),
        ocupacao_media: z.number().min(0).max(1),
      }),
    )
    .max(3),
  campanha: z.object({
    dias: z.array(z.string()).min(1).max(7),
    hora_inicio: z.number().int().min(0).max(23),
    hora_fim: z.number().int().min(1).max(24),
    desconto_reais: z.number().positive(),
    validade_dias: z.number().int().min(1).max(90),
    limite_diario: z.number().int().min(1).max(100),
  }),
  explicacao: z.string().min(10).max(500),
});
type RespostaIA = z.infer<typeof esquema>;

export type CampanhaSugerida = {
  dias: number[];
  hora_inicio: number;
  hora_fim: number;
  desconto_reais: number;
  validade_dias: number;
  limite_diario: number;
};
export type Diagnostico = {
  faixas: { dia_semana: number; hora_inicio: number; hora_fim: number; ocupacao_media: number }[];
  campanha: CampanhaSugerida | null;
  explicacao: string;
  ajustes: string[]; // o que o validador mudou na sugestão
  usouFallback: boolean;
};

const pct = (v: number) => Math.round(v * 100);
const JANTAR = { inicio: 18, fim: 22 };

function tabelaOcupacao(ocupacoes: Ocupacao[]) {
  return NOMES_DIAS.map((nome, dia) => {
    const horas = ocupacoes
      .filter((o) => o.dia_semana === dia)
      .sort((a, b) => a.hora - b.hora)
      .map((o) => `${o.hora}h ${pct(o.ocupacao_media)}`);
    return `${nome}: ${horas.join(", ")}`;
  }).join("\n");
}

const mediaFaixa = (ocupacoes: Ocupacao[], dia: number, inicio: number, fim: number) => {
  const h = verificarFaixa(ocupacoes, dia, inicio, fim).horas.map((x) => x.ocupacao ?? 0);
  return h.length ? h.reduce((a, b) => a + b, 0) / h.length : 0;
};

// Sugestão feita só pelo código, usada quando a IA falha.
export function diagnosticoPadrao(r: Restaurante, ocupacoes: Ocupacao[], descontoMaximo: number): Omit<Diagnostico, "ajustes" | "usouFallback"> {
  // Prefere o horário de jantar (18h às 22h), quando o salão costuma ter movimento;
  // só usa outros horários se não houver nenhuma faixa vazia no jantar.
  const todas = faixasOciosas(ocupacoes);
  const recortar = (f: (typeof todas)[number]) => {
    const inicio = Math.max(f.hora_inicio, JANTAR.inicio);
    const fim = Math.min(f.hora_fim, JANTAR.fim);
    return { ...f, hora_inicio: inicio, hora_fim: fim, ocupacao_media: mediaFaixa(ocupacoes, f.dia_semana, inicio, fim) };
  };
  const noJantar = todas.map(recortar).filter((f) => f.hora_fim - f.hora_inicio >= 2);
  const faixas = (noJantar.length ? noJantar : todas.filter((f) => f.hora_fim - f.hora_inicio >= 2))
    .sort((a, b) => a.ocupacao_media - b.ocupacao_media)
    .slice(0, 3);
  const melhor = faixas[0];
  if (!melhor) return { faixas: [], campanha: null, explicacao: "Não encontrei horários com o salão abaixo de 40% de ocupação. Por enquanto, não vale criar uma campanha." };
  const inicio = melhor.hora_inicio;
  const fim = Math.min(melhor.hora_fim, inicio + 2);
  const dias = [0, 1, 2, 3, 4, 5, 6].filter((d) => verificarFaixa(ocupacoes, d, inicio, fim).ociosa);
  const desconto = ajustarSugestao(Math.floor(descontoMaximo * 0.75), descontoMaximo, r).valor;
  return {
    faixas,
    campanha: { dias, hora_inicio: inicio, hora_fim: fim, desconto_reais: desconto, validade_dias: 21, limite_diario: 10 },
    explicacao: `O salão fica mais vazio na ${listaDias(dias)}, das ${faixaHoras(inicio, fim)}. Sugiro um convite de ${reais(desconto)} para quem pede delivery daqui e mora perto, só nesses horários.`,
  };
}

export async function analisarSalao(r: Restaurante, ocupacoes: Ocupacao[], clientesProximos: number, descontoMaximo: number): Promise<Diagnostico> {
  const financeiro: Financeiro = r;
  const paraNumeros = (resposta: RespostaIA) => resposta.campanha.dias.map(diaPorNome);

  const { resultado, usouFallback } = await chamarIA<RespostaIA>({
    tipo: "diagnostico",
    versao: VERSAO_DIAGNOSTICO,
    campos: {
      nome: r.nome,
      categoria: r.categoria,
      ticket_medio: r.ticket_medio,
      custo_medio: r.custo_medio,
      margem_minima: pct(r.margem_minima),
      clientes_proximos: clientesProximos,
      tabela_ocupacao_dia_hora: tabelaOcupacao(ocupacoes),
      desconto_maximo: descontoMaximo,
    },
    esquema,
    maxTokens: 3000,
    conferir: (resposta) => {
      const problemas: string[] = [];
      const dias = paraNumeros(resposta);
      if (dias.some((d) => d === null)) problemas.push("Algum dia da campanha não é um dia da semana válido");
      const c = resposta.campanha;
      if (c.hora_inicio >= c.hora_fim) problemas.push("hora_inicio precisa ser menor que hora_fim");
      else if (!dias.includes(null)) {
        const v = validarHorariosCampanha({ dias: dias as number[], hora_inicio: c.hora_inicio, hora_fim: c.hora_fim }, ocupacoes);
        for (const d of v.porDia.filter((x) => !x.ociosa)) {
          problemas.push(`Na ${NOMES_DIAS[d.dia]} das ${c.hora_inicio}h às ${c.hora_fim}h o salão não fica abaixo de 40% em todas as horas`);
        }
      }
      for (const f of resposta.faixas_ociosas) {
        const dia = diaPorNome(f.dia_semana);
        if (dia === null || f.hora_inicio >= f.hora_fim) {
          problemas.push(`Faixa inválida: ${f.dia_semana} ${f.hora_inicio}h-${f.hora_fim}h`);
          continue;
        }
        if (!verificarFaixa(ocupacoes, dia, f.hora_inicio, f.hora_fim).ociosa) problemas.push(`A faixa ${f.dia_semana} ${f.hora_inicio}h-${f.hora_fim}h não é ociosa`);
        else if (Math.abs(mediaFaixa(ocupacoes, dia, f.hora_inicio, f.hora_fim) - f.ocupacao_media) > 0.05) problemas.push(`A ocupação da faixa ${f.dia_semana} ${f.hora_inicio}h não confere com os dados`);
      }
      if (contarFrases(resposta.explicacao) > 3) problemas.push("A explicação tem mais de 3 frases");
      const permitidos = [
        ...ocupacoes.map((o) => o.ocupacao_media),
        ...Array.from({ length: 25 }, (_, h) => h),
        r.ticket_medio, r.custo_medio, r.margem_minima, clientesProximos, descontoMaximo,
        REGRAS.ocupacao.ociosoAbaixoDe, REGRAS.ocupacao.picoAPartirDe,
        c.desconto_reais, c.validade_dias, c.limite_diario,
        ...resposta.faixas_ociosas.map((f) => f.ocupacao_media),
      ];
      problemas.push(...conferirNumeros(resposta.explicacao, permitidos).map((p) => `Explicação: ${p}`));
      return problemas;
    },
    padrao: () => {
      // Formato da IA, montado a partir da sugestão do código.
      const p = diagnosticoPadrao(r, ocupacoes, descontoMaximo);
      const nome = (d: number) => NOMES_DIAS[d].normalize("NFD").replace(/[̀-ͯ]/g, "");
      return {
        faixas_ociosas: p.faixas.map((f) => ({ ...f, dia_semana: nome(f.dia_semana) })),
        campanha: p.campanha
          ? { ...p.campanha, dias: p.campanha.dias.map(nome) }
          : { dias: [], hora_inicio: 0, hora_fim: 0, desconto_reais: 0, validade_dias: 21, limite_diario: 10 },
        explicacao: p.explicacao,
      };
    },
  });

  const dias = paraNumeros(resultado).filter((d): d is number => d !== null);
  const semCampanha = dias.length === 0;
  const ajuste = semCampanha ? null : ajustarSugestao(resultado.campanha.desconto_reais, descontoMaximo, financeiro);
  return {
    faixas: resultado.faixas_ociosas.flatMap((f) => {
      const dia = diaPorNome(f.dia_semana);
      return dia === null ? [] : [{ ...f, dia_semana: dia, ocupacao_media: mediaFaixa(ocupacoes, dia, f.hora_inicio, f.hora_fim) }];
    }),
    campanha: semCampanha ? null : { ...resultado.campanha, dias: [...dias].sort(), desconto_reais: ajuste!.valor },
    explicacao: resultado.explicacao,
    ajustes: ajuste?.motivos ?? [],
    usouFallback,
  };
}
