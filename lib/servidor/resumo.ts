// Resumo da semana no topo de Resultados (7.4, v4): gera uma vez, guarda no banco e
// devolve pronto. O ajuste aceito vira uma campanha nova do testador, pelas mesmas
// regras do copiloto (aprovarCampanha confere tudo de novo).
import "server-only";
import { createHash } from "node:crypto";
import { nomesDaCampanha } from "@/lib/ia/ofertas";
import { resumirSemana, type ResumoSemana } from "@/lib/ia/resumo";
import { aplicarAjuste, type Metrica } from "@/lib/regras/ajuste";
import { camposEditaveis, type CampanhaEditavel } from "@/lib/regras/campanha";
import { buscarCardapio, buscarOcupacao, campanhaAtiva } from "./dados";
import { financeiro, restauranteDemo } from "./restaurante";
import { carregarResultados, numerosParaResumo, type ResultadosPainel } from "./simulacao";
import { db, ou } from "./supabase";

export type ResumoGuardado = ResumoSemana & { id: string | null; aplicadoEm: string | null; iaFora: boolean };

const metricasDe = (r: ResultadosPainel): Record<Metrica, number | null> => ({
  taxa_primeira_visita: r.teste.taxaVisita,
  segunda_visita: r.segundaVisita.taxa,
  horario_tranquilo: r.eficiencia.taxa,
  custo_por_visita: r.custoPorVisitaAMais,
  visitas_a_mais: r.visitasAMais,
});

// A chave do resumo guardado: a rodada da simulação, o dia e a campanha de quem vê.
// Os números do painel mudam um pouco com a hora; a rodada e o dia, não.
async function marcaDaRodada(restauranteId: string) {
  const sim = ou(
    await db().from("campaigns").select("criado_em").eq("restaurant_id", restauranteId).eq("simulado", true).order("criado_em", { ascending: false }).limit(1).maybeSingle(),
    "rodada da simulação",
  ) as { criado_em: string } | null;
  return `${sim?.criado_em ?? "sem-simulacao"}|${new Date().toISOString().slice(0, 10)}`;
}
const chaveDe = (rodada: string, campanha: CampanhaEditavel, dono: string) =>
  `${createHash("sha256").update(JSON.stringify({ rodada, campanha })).digest("hex").slice(0, 32)}:${dono}`;

// visitante: quem está vendo. iaFora: botão dos bastidores ou limite de chamadas.
export async function obterResumo(visitante: string | null, iaFora: boolean, forcar = false): Promise<ResumoGuardado | null> {
  const r = await restauranteDemo();
  const [res, campanha, cardapio, ocupacoes, rodada] = await Promise.all([
    carregarResultados(new Date(), r.id),
    campanhaAtiva(r.id, visitante),
    buscarCardapio(r.id),
    buscarOcupacao(r.id),
    marcaDaRodada(r.id),
  ]);
  if (!campanha || (res.teste.clientes === 0 && res.controle.clientes === 0)) return null;

  const base = camposEditaveis(campanha);
  const numeros = numerosParaResumo(res);
  const dono = campanha.visitante ?? "casa";
  const chave = chaveDe(rodada, base, dono);

  if (!iaFora && !forcar) {
    const salvo = ou(await db().from("resumos_semana").select("id, resultado, aplicado_em").eq("chave", chave).maybeSingle(), "resumo guardado") as {
      id: string;
      resultado: ResumoSemana;
      aplicado_em: string | null;
    } | null;
    if (salvo) return { ...salvo.resultado, id: salvo.id, aplicadoEm: salvo.aplicado_em, iaFora: false };
  }

  const resumo = await resumirSemana({
    nome: r.nome,
    campanha: base,
    nomes: nomesDaCampanha(campanha, cardapio),
    numeros,
    metricas: metricasDe(res),
    periodo: { semanas: res.dias / 7, simulado: res.simulado },
    ocupacoes,
    cardapio,
    financeiro: financeiro(r),
    simularFalha: iaFora,
  });
  // Texto padrão não é guardado: na próxima visita, a IA tenta de novo.
  if (resumo.usouFallback) return { ...resumo, id: null, aplicadoEm: null, iaFora };
  const linha = ou(
    await db()
      .from("resumos_semana")
      .upsert({ restaurant_id: r.id, chave, visitante: campanha.visitante ?? null, campanha_base: base, resultado: resumo, aplicado_em: null }, { onConflict: "chave" })
      .select("id")
      .single(),
    "guardar resumo",
  ) as { id: string };
  return { ...resumo, id: linha.id, aplicadoEm: null, iaFora: false };
}

// O ajuste guardado, aplicado na campanha de onde ele saiu. Serve ao "Aceitar" e ao copiloto.
export async function ajusteGuardado(id: string) {
  const linha = ou(await db().from("resumos_semana").select("id, campanha_base, resultado, aplicado_em").eq("id", id).maybeSingle(), "ajuste guardado") as {
    id: string;
    campanha_base: CampanhaEditavel;
    resultado: ResumoSemana;
    aplicado_em: string | null;
  } | null;
  if (!linha || linha.resultado.ajuste.tipo === "nenhum") return null;
  return { ...linha, campanhaNova: aplicarAjuste(linha.campanha_base, linha.resultado.ajuste) };
}

// Depois de aceito, a campanha do testador muda e o resumo seria gerado de novo.
// Guarda uma cópia com a chave da campanha nova, marcada como aplicada.
export async function marcarAplicado(id: string, visitante: string | null, campanhaNova: CampanhaEditavel, quando: Date) {
  const r = await restauranteDemo();
  const linha = await ajusteGuardado(id);
  if (!linha) return;
  const chave = chaveDe(await marcaDaRodada(r.id), camposEditaveis(campanhaNova), visitante ?? "casa");
  ou(
    await db()
      .from("resumos_semana")
      .upsert({ restaurant_id: r.id, chave, visitante, campanha_base: linha.campanha_base, resultado: linha.resultado, aplicado_em: quando.toISOString() }, { onConflict: "chave" })
      .select("id"),
    "marcar ajuste aplicado",
  );
}
