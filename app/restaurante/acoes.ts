"use server";
// Ações do restaurante. Toda chamada à IA acontece aqui, no servidor.
// A campanha aprovada por um testador vale só para ele (decisão do Samuel, 14/12).
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { COOKIE_IA_FORA } from "@/lib/demo/cenarios";
import { analisarSalao } from "@/lib/ia/diagnostico";
import { gerarMateriais } from "@/lib/ia/materiais";
import { nomesDaCampanha } from "@/lib/ia/ofertas";
import { resumirSemana } from "@/lib/ia/resumo";
import { buscarCardapio, buscarOcupacao, campanhaAtiva } from "@/lib/servidor/dados";
import { iaForaDoAr } from "@/lib/servidor/ia-demo";
import { mensagemLimite, permitido } from "@/lib/servidor/limite";
import { agora } from "@/lib/servidor/relogio";
import { aprovarCampanha, clientesProximos, financeiro, pratoMaisPedido, restauranteDemo, salvarMateriais, type MateriaisSalao } from "@/lib/servidor/restaurante";
import { carregarResultados, limparSimulacao, numerosParaResumo, resetarDados, simularQuatroSemanas } from "@/lib/servidor/simulacao";
import { idVisitante } from "@/lib/servidor/visitante";

export async function analisarMeuSalao() {
  const r = await restauranteDemo();
  const momento = await agora();
  const [ocupacoes, cardapio, clientes, prato] = await Promise.all([buscarOcupacao(r.id), buscarCardapio(r.id), clientesProximos(r, momento), pratoMaisPedido(r, momento)]);
  return analisarSalao({ restaurante: r, financeiro: financeiro(r), ocupacoes, cardapio, clientes, pratoMaisPedido: prato, simularFalha: await iaForaDoAr() });
}

const esquemaCampanha = z.object({
  dias: z.array(z.number().int().min(0).max(6)).max(7),
  hora_inicio: z.number().int().min(0).max(23),
  hora_fim: z.number().int().min(1).max(24),
  item_2por1: z.string().max(80),
  dois_por_um_so_no_horario: z.boolean(),
  bonus_tipo: z.enum(["cortesia", "selo_dobro"]),
  bonus_item: z.string().max(80).nullable(),
  selos_cartela: z.number().int().min(0).max(50),
  premio_item: z.string().max(80),
  limite_diario: z.number().int().min(0).max(1000),
  teto_diario: z.number().int().min(0).max(1000),
});

export async function aprovarMinhaCampanha(entrada: z.input<typeof esquemaCampanha>, explicacaoIa: string | null) {
  if (!(await permitido("aprovar"))) return { ok: false as const, erro: mensagemLimite("aprovar"), verificacoes: [] };
  const campanha = esquemaCampanha.parse(entrada);
  const r = await restauranteDemo();
  const resultado = await aprovarCampanha(campanha, explicacaoIa?.slice(0, 1000) ?? null, await idVisitante(), await agora());
  if (!resultado.ok) return { ok: false as const, erro: null, verificacoes: resultado.verificacoes };
  const cardapio = await buscarCardapio(r.id);
  await salvarMateriais(resultado.campanha.id, semProblemas(await gerarMateriais(r, resultado.campanha, cardapio, await iaForaDoAr())));
  redirect("/restaurante/materiais");
}

// O banco guarda só os textos; os motivos de descarte ficam no ai_logs.
const semProblemas = (m: MateriaisSalao & { problemas: string[] }): MateriaisSalao => ({
  roteiro_garcom: m.roteiro_garcom,
  recado: m.recado,
  crm: m.crm,
  usou_fallback: m.usou_fallback,
  versao: m.versao,
  gerado_em: m.gerado_em,
});

export async function gerarMateriaisDeNovo() {
  const r = await restauranteDemo();
  const campanha = await campanhaAtiva(r.id, await idVisitante());
  if (!campanha) return;
  await salvarMateriais(campanha.id, semProblemas(await gerarMateriais(r, campanha, await buscarCardapio(r.id), await iaForaDoAr())));
  refresh();
}

// Botão dos bastidores: simula a IA fora do ar (vale até desligar), no cliente e no restaurante.
export async function alternarIaForaDoAr() {
  const loja = await cookies();
  if (loja.get(COOKIE_IA_FORA)?.value === "1") loja.delete(COOKIE_IA_FORA);
  else loja.set(COOKIE_IA_FORA, "1", { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 6 });
  refresh();
}

// ---------- Resultados (seção 10 e 8.3) ----------
// A simulação e a leitura usam a hora real, não o relógio da demo: a base simulada é a
// mesma para todos os visitantes, e cada um pode ter o relógio num dia diferente.

export async function simularSemanas() {
  if (!(await permitido("simular"))) return { ok: false as const, erro: mensagemLimite("simular") };
  try {
    const r = await simularQuatroSemanas(new Date());
    refresh();
    return { ok: true as const, ...r };
  } catch (e) {
    return { ok: false as const, erro: e instanceof Error ? e.message : "Não deu para simular agora." };
  }
}

export async function apagarSimulacao() {
  if (!(await permitido("simular"))) return { ok: false as const, erro: mensagemLimite("simular") };
  await limparSimulacao();
  refresh();
  return { ok: true as const };
}

// Apaga tudo e recria o seed, inclusive as cópias de cada visitante.
export async function resetarTodosOsDados() {
  if (!(await permitido("resetar"))) return { ok: false as const, erro: mensagemLimite("resetar") };
  await resetarDados();
  refresh();
  return { ok: true as const };
}

export async function resumirMinhaSemana() {
  const r = await restauranteDemo();
  const momento = new Date();
  const [res, campanha, cardapio, iaFora] = await Promise.all([carregarResultados(momento, r.id), campanhaAtiva(r.id, await idVisitante()), buscarCardapio(r.id), iaForaDoAr()]);
  const nomes = campanha ? nomesDaCampanha(campanha, cardapio) : null;
  const numeros = numerosParaResumo(res);
  const falha = iaFora || !(await permitido("ia"));
  const resumo = await resumirSemana(r.nome, campanha, nomes, numeros, { semanas: res.dias / 7, simulado: res.simulado }, falha);
  return { ...resumo, numeros, iaFora };
}
