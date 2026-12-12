// 7.4 Resumo semanal. A IA não calcula nada: só explica números que o código calculou.
import "server-only";
import { z } from "zod";
import { faixaHoras, listaDias, reais } from "@/lib/formato";
import type { Campanha } from "@/lib/regras/tipos";
import { conferirNumeros, contarFrases } from "./conferir";
import { chamarIA } from "./executar";

export const VERSAO_RESUMO = "v2";

const esquema = z.object({ resumo: z.string().min(10).max(500), sugestao: z.string().min(5).max(250) });
export type Numero = { rotulo: string; valor: number; formato?: "reais" | "pct" };

const mostrar = (n: Numero) => (n.formato === "reais" ? reais(n.valor) : n.formato === "pct" ? `${Math.round(n.valor * 100)}%` : String(n.valor));

export function resumoPadrao(numeros: Numero[], semanas = 4) {
  const linhas = numeros.slice(0, 3).map((n) => `${n.rotulo.toLowerCase()}: ${mostrar(n)}`);
  return {
    resumo: `Nas últimas ${semanas} semanas, ${linhas.join("; ")}.`,
    sugestao: "Deixe a campanha rodar mais alguns dias antes de mudar as ofertas.",
  };
}

export async function resumirSemana(nome: string, campanha: Campanha | null, numeros: Numero[], periodo: { semanas: number; simulado: boolean }) {
  const descricaoCampanha = campanha
    ? `${listaDias(campanha.dias)}, das ${faixaHoras(campanha.hora_inicio, campanha.hora_fim)}, 2 por 1 na primeira visita, ${campanha.bonus_tipo === "cortesia" ? "cortesia" : "selo em dobro"} no horário tranquilo, cartela de ${campanha.selos_cartela} selos, até ${campanha.limite_diario} convites por dia`
    : "Sem campanha ativa";
  const permitidos = [
    ...numeros.map((n) => n.valor),
    ...(campanha ? [campanha.hora_inicio, campanha.hora_fim, campanha.limite_diario, campanha.selos_cartela] : []),
    7, // "7 dias"
    periodo.semanas, periodo.semanas * 7, 30, // "4 semanas", "28 dias", "30 dias"
  ];
  const { resultado, usouFallback } = await chamarIA({
    tipo: "resumo",
    versao: VERSAO_RESUMO,
    campos: {
      nome,
      periodo: `Últimas ${periodo.semanas} semanas${periodo.simulado ? ". Dados simulados (protótipo), não são clientes reais." : ""}`,
      campanha: descricaoCampanha,
      numeros: numeros.map((n) => `${n.rotulo}: ${mostrar(n)}`).join("\n"),
    },
    esquema,
    conferir: (r) => [
      ...conferirNumeros(`${r.resumo} ${r.sugestao}`, permitidos),
      ...(contarFrases(`${r.resumo} ${r.sugestao}`) > 4 ? ["Mais de 4 frases"] : []),
    ],
    padrao: () => resumoPadrao(numeros, periodo.semanas),
  });
  return { ...resultado, usouFallback };
}
