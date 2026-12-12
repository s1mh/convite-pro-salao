// 7.1 Copiloto da campanha. A IA analisa a ocupação e sugere a campanha com as ofertas
// reais do Comer Fora (2 por 1, bônus do horário tranquilo, cartela). O código confere cada
// hora contra a ocupação e cada item contra a trava de margem, troca o que não serve e diz
// o que mudou. Nada vai ao ar sem a aprovação do restaurante.
import "server-only";
import { z } from "zod";
import { listaDias, faixaHoras } from "@/lib/formato";
import type { CampanhaEditavel } from "@/lib/regras/campanha";
import { REGRAS } from "@/lib/regras/config";
import { faixasOciosas, NOMES_DIAS, validarHorariosCampanha, verificarFaixa } from "@/lib/regras/horario";
import { ajustarSugestaoOfertas, margemCortesia, margemDoisPorUm } from "@/lib/regras/margem";
import type { Financeiro, ItemCardapio, Ocupacao } from "@/lib/regras/tipos";
import type { Restaurante } from "@/lib/servidor/dados";
import { conferirNumeros, contarFrases, diaPorNome } from "./conferir";
import { chamarIA } from "./executar";

export const VERSAO_DIAGNOSTICO = "v2";

const esquema = z.object({
  faixas_ociosas: z
    .array(z.object({ dia_semana: z.string(), hora_inicio: z.number().int().min(0).max(23), hora_fim: z.number().int().min(1).max(24), ocupacao_media: z.number().min(0).max(1) }))
    .max(3),
  campanha: z.object({
    dias: z.array(z.string()).min(1).max(7),
    hora_inicio: z.number().int().min(0).max(23),
    hora_fim: z.number().int().min(1).max(24),
    item_2por1: z.string(),
    bonus_tipo: z.enum(["cortesia", "selo_dobro"]),
    bonus_item: z.string().nullable(),
    selos_cartela: z.number().int(),
    premio_item: z.string(),
    limite_diario: z.number().int().min(1).max(100),
  }),
  explicacao: z.string().min(10).max(500, "a explicação passou de 500 caracteres; encurte"),
});
type RespostaIA = z.infer<typeof esquema>;

export type Faixa = { dia_semana: number; hora_inicio: number; hora_fim: number; ocupacao_media: number };
export type Diagnostico = {
  faixas: Faixa[];
  campanha: CampanhaEditavel | null;
  explicacao: string;
  ajustes: string[]; // o que o código mudou na sugestão
  usouFallback: boolean;
  problemas: string[]; // por que a IA não foi usada (bastidores)
};

export type EntradaCopiloto = {
  restaurante: Restaurante;
  financeiro: Financeiro;
  ocupacoes: Ocupacao[];
  cardapio: ItemCardapio[];
  clientes: { primeiraVisita: number; volta: number };
  pratoMaisPedido: string | null; // id do item
  simularFalha?: boolean;
};

const pct = (v: number) => Math.round(v * 100);
const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");
const JANTAR = { inicio: 18, fim: 23 };
const tetoPadrao = (limite: number) => Math.max(limite, Math.round(limite * 1.25));

const mediaFaixa = (ocupacoes: Ocupacao[], dia: number, inicio: number, fim: number) => {
  const h = verificarFaixa(ocupacoes, dia, inicio, fim).horas.map((x) => x.ocupacao ?? 0);
  return h.length ? h.reduce((a, b) => a + b, 0) / h.length : 0;
};

function tabelaOcupacao(ocupacoes: Ocupacao[]) {
  return NOMES_DIAS.map((nome, dia) => {
    const horas = ocupacoes.filter((o) => o.dia_semana === dia).sort((a, b) => a.hora - b.hora).map((o) => `${o.hora}h ${pct(o.ocupacao_media)}`);
    return `${nome}: ${horas.join(", ")}`;
  }).join("\n");
}

function tabelaCardapio(cardapio: ItemCardapio[], f: Financeiro) {
  return cardapio
    .filter((i) => i.preco_salao !== null)
    .map((i) => {
      const doisPorUm = i.categoria === "prato" ? `${pct(margemDoisPorUm(i.preco_salao!, f))}%` : "-";
      return `${i.id} | ${i.nome} | ${i.categoria} | R$ ${i.preco_salao!.toFixed(2)} | R$ ${i.custo.toFixed(2)} | ${doisPorUm} | ${pct(margemCortesia(i.custo, f))}%`;
    })
    .join("\n");
}

// Faixas ociosas da semana, preferindo o jantar (quando a cantina tem movimento para ganhar).
function melhoresFaixas(ocupacoes: Ocupacao[]): Faixa[] {
  const todas = faixasOciosas(ocupacoes);
  const recortar = (f: Faixa) => {
    const inicio = Math.max(f.hora_inicio, JANTAR.inicio);
    const fim = Math.min(f.hora_fim, JANTAR.fim);
    return { ...f, hora_inicio: inicio, hora_fim: fim, ocupacao_media: mediaFaixa(ocupacoes, f.dia_semana, inicio, fim) };
  };
  const noJantar = todas.map(recortar).filter((f) => f.hora_fim - f.hora_inicio >= 2);
  return (noJantar.length ? noJantar : todas.filter((f) => f.hora_fim - f.hora_inicio >= 2)).sort((a, b) => a.ocupacao_media - b.ocupacao_media).slice(0, 3);
}

// Sugestão feita só pelo código: usada quando a IA falha (e como ponto de partida das trocas).
export function campanhaPadrao(e: EntradaCopiloto) {
  const faixas = melhoresFaixas(e.ocupacoes);
  const melhor = faixas[0];
  if (!melhor) return { faixas, campanha: null, explicacao: "Não encontrei horários com o salão abaixo de 40% de ocupação. Por enquanto, não vale criar uma campanha." };
  const inicio = melhor.hora_inicio;
  const fim = Math.min(melhor.hora_fim, inicio + 3);
  const dias = [0, 1, 2, 3, 4, 5, 6].filter((d) => verificarFaixa(e.ocupacoes, d, inicio, fim).ociosa);
  const { ofertas } = ajustarSugestaoOfertas(
    { item_2por1: e.pratoMaisPedido ?? "", bonus_tipo: "cortesia", bonus_item: null, selos_cartela: REGRAS.cartela.selosPadrao, premio_item: "" },
    e.cardapio,
    e.financeiro,
  );
  const limite = 10;
  const campanha: CampanhaEditavel = { dias, hora_inicio: inicio, hora_fim: fim, ...ofertas, dois_por_um_so_no_horario: true, limite_diario: limite, teto_diario: tetoPadrao(limite) };
  const nome = (id: string | null) => e.cardapio.find((i) => i.id === id)?.nome.toLowerCase() ?? "";
  return {
    faixas,
    campanha,
    explicacao: `O salão fica mais vazio na ${listaDias(dias)}, das ${faixaHoras(inicio, fim)}. Sugiro o 2 por 1 na ${nome(ofertas.item_2por1)}, o prato que mais sai no delivery, e ${nome(ofertas.bonus_item)} de cortesia nesse horário. A cartela de ${ofertas.selos_cartela} selos dá ${nome(ofertas.premio_item)} de prêmio.`,
  };
}

const paraDias = (r: RespostaIA) => r.campanha.dias.map(diaPorNome);

export async function analisarSalao(e: EntradaCopiloto): Promise<Diagnostico> {
  const { restaurante: r, financeiro: f, ocupacoes, cardapio } = e;
  const ids = new Set(cardapio.map((i) => i.id));
  const nomeMaisPedido = cardapio.find((i) => i.id === e.pratoMaisPedido)?.nome ?? "não sabemos";

  const { resultado, usouFallback, problemas } = await chamarIA<RespostaIA>({
    tipo: "diagnostico",
    versao: VERSAO_DIAGNOSTICO,
    simularFalha: e.simularFalha,
    maxTokens: 3000,
    campos: {
      nome: r.nome,
      categoria: r.categoria,
      lugares: r.lugares,
      ticket_mesa: f.ticket_mesa,
      custo_mesa: f.custo_mesa,
      margem_minima: pct(f.margem_minima),
      clientes_primeira_visita: e.clientes.primeiraVisita,
      clientes_volta: e.clientes.volta,
      prato_mais_pedido: nomeMaisPedido,
      abre: r.abre,
      fecha: r.fecha,
      tabela_ocupacao: tabelaOcupacao(ocupacoes),
      tabela_cardapio: tabelaCardapio(cardapio, f),
    },
    esquema,
    conferir: (resposta) => {
      const erros: string[] = [];
      const dias = paraDias(resposta);
      const c = resposta.campanha;
      if (dias.some((d) => d === null)) erros.push("Algum dia da campanha não é um dia da semana válido");
      if (c.hora_inicio >= c.hora_fim) erros.push("hora_inicio precisa ser menor que hora_fim");
      else if (!dias.includes(null)) {
        const v = validarHorariosCampanha({ dias: dias as number[], hora_inicio: c.hora_inicio, hora_fim: c.hora_fim }, ocupacoes);
        for (const d of v.porDia.filter((x) => !x.ociosa)) erros.push(`Na ${NOMES_DIAS[d.dia]} das ${c.hora_inicio}h às ${c.hora_fim}h o salão não fica abaixo de 40% em todas as horas`);
      }
      for (const [campo, id] of [["item_2por1", c.item_2por1], ["premio_item", c.premio_item], ["bonus_item", c.bonus_item]] as const) {
        if (id !== null && !ids.has(id)) erros.push(`${campo}: "${id}" não é um id do cardápio`);
      }
      for (const fx of resposta.faixas_ociosas) {
        const dia = diaPorNome(fx.dia_semana);
        if (dia === null || fx.hora_inicio >= fx.hora_fim) erros.push(`Faixa inválida: ${fx.dia_semana} ${fx.hora_inicio}h-${fx.hora_fim}h`);
        else if (!verificarFaixa(ocupacoes, dia, fx.hora_inicio, fx.hora_fim).ociosa) erros.push(`A faixa ${fx.dia_semana} ${fx.hora_inicio}h-${fx.hora_fim}h não é ociosa`);
      }
      if (contarFrases(resposta.explicacao) > 3) erros.push("A explicação tem mais de 3 frases");
      // Todo número da explicação precisa estar nos dados recebidos.
      const permitidos = [
        ...ocupacoes.map((o) => o.ocupacao_media),
        ...Array.from({ length: 25 }, (_, h) => h),
        ...cardapio.flatMap((i) => [i.preco_salao ?? 0, i.custo, margemCortesia(i.custo, f), i.preco_salao ? margemDoisPorUm(i.preco_salao, f) : 0]),
        f.ticket_mesa, f.custo_mesa, f.margem_minima, r.lugares, e.clientes.primeiraVisita, e.clientes.volta,
        REGRAS.ocupacao.ociosoAbaixoDe, REGRAS.ocupacao.picoAPartirDe, c.selos_cartela, c.limite_diario, 1, 2,
        ...resposta.faixas_ociosas.map((x) => x.ocupacao_media),
      ];
      erros.push(...conferirNumeros(resposta.explicacao, permitidos).map((p) => `Explicação: ${p}`));
      return erros;
    },
    padrao: () => {
      const p = campanhaPadrao(e);
      const nome = (d: number) => semAcento(NOMES_DIAS[d]);
      return {
        faixas_ociosas: p.faixas.map((x) => ({ ...x, dia_semana: nome(x.dia_semana) })),
        campanha: p.campanha
          ? { ...p.campanha, dias: p.campanha.dias.map(nome) }
          : { dias: [], hora_inicio: 0, hora_fim: 0, item_2por1: "", bonus_tipo: "cortesia" as const, bonus_item: null, selos_cartela: 5, premio_item: "", limite_diario: 10 },
        explicacao: p.explicacao,
      };
    },
  });

  const faixas = resultado.faixas_ociosas.flatMap((x) => {
    const dia = diaPorNome(x.dia_semana);
    return dia === null ? [] : [{ ...x, dia_semana: dia, ocupacao_media: mediaFaixa(ocupacoes, dia, x.hora_inicio, x.hora_fim) }];
  });
  const dias = paraDias(resultado).filter((d): d is number => d !== null).sort();
  if (!dias.length) return { faixas, campanha: null, explicacao: resultado.explicacao, ajustes: [], usouFallback, problemas };

  // A trava de margem confere os itens, mesmo que a IA tenha passado na conferência.
  const c = resultado.campanha;
  const ajuste = ajustarSugestaoOfertas(
    { item_2por1: c.item_2por1, bonus_tipo: c.bonus_tipo, bonus_item: c.bonus_item, selos_cartela: c.selos_cartela, premio_item: c.premio_item },
    cardapio,
    f,
  );
  const limite = Math.min(50, Math.max(1, c.limite_diario));
  return {
    faixas,
    campanha: { dias, hora_inicio: c.hora_inicio, hora_fim: c.hora_fim, ...ajuste.ofertas, dois_por_um_so_no_horario: true, limite_diario: limite, teto_diario: tetoPadrao(limite) },
    explicacao: resultado.explicacao,
    ajustes: ajuste.motivos,
    usouFallback,
    problemas,
  };
}
