// 7.4 Resumo semanal. A IA não calcula nada: só explica números que o código calculou.
import "server-only";
import { z } from "zod";
import { faixaHoras, listaDias, reais } from "@/lib/formato";
import type { Campanha } from "@/lib/regras/tipos";
import { conferirNumeros, contarFrases } from "./conferir";
import { chamarIA } from "./executar";

export const VERSAO_RESUMO = "v3";

const esquema = z.object({ resumo: z.string().min(10).max(500), sugestao: z.string().min(5).max(250) });
export type Numero = { rotulo: string; valor: number; formato?: "reais" | "pct" };
export type NomesCampanha = { prato: string; bonus: string; premio: string }; // de nomesDaCampanha

const mostrar = (n: Numero) => (n.formato === "reais" ? reais(n.valor) : n.formato === "pct" ? `${Math.round(n.valor * 100)}%` : String(n.valor));

export function resumoPadrao(numeros: Numero[], semanas = 4) {
  const linhas = numeros.slice(0, 3).map((n) => `${n.rotulo.toLowerCase()}: ${mostrar(n)}`);
  return {
    resumo: `Nas últimas ${semanas} semanas, ${linhas.join("; ")}.`,
    sugestao: "Deixe a campanha rodar mais alguns dias antes de mudar as ofertas.",
  };
}

export function descreverCampanha(c: Campanha | null, nomes: NomesCampanha | null) {
  if (!c || !nomes) return "Sem campanha ativa";
  return `${listaDias(c.dias)}, das ${faixaHoras(c.hora_inicio, c.hora_fim)}: 2 por 1 em ${nomes.prato} na primeira visita, ${nomes.bonus} no horário tranquilo, cartela de ${c.selos_cartela} selos com ${nomes.premio} de prêmio, até ${c.limite_diario} convites por dia`;
}

export async function resumirSemana(
  nome: string,
  campanha: Campanha | null,
  nomes: NomesCampanha | null,
  numeros: Numero[],
  periodo: { semanas: number; simulado: boolean },
  simularFalha = false,
) {
  const permitidos = [
    ...numeros.map((n) => n.valor),
    ...(campanha ? [campanha.hora_inicio, campanha.hora_fim, campanha.limite_diario, campanha.selos_cartela] : []),
    1, 2, // "2 por 1"
    7, // "7 dias"
    periodo.semanas, periodo.semanas * 7, 30, // "4 semanas", "28 dias", "30 dias"
  ];
  const r = await chamarIA({
    tipo: "resumo",
    versao: VERSAO_RESUMO,
    campos: {
      nome,
      periodo: `Últimas ${periodo.semanas} semanas${periodo.simulado ? ". Dados simulados (protótipo), não são clientes reais." : ""}`,
      campanha: descreverCampanha(campanha, nomes),
      numeros: numeros.map((n) => `${n.rotulo}: ${mostrar(n)}`).join("\n"),
    },
    esquema,
    conferir: (x) => {
      const tudo = `${x.resumo} ${x.sugestao}`;
      return [
        ...conferirNumeros(tudo, permitidos),
        ...(contarFrases(tudo) > 4 ? ["Mais de 4 frases"] : []),
        ...(/desconto/i.test(tudo) ? ["Fala em desconto, que não existe no produto"] : []),
      ];
    },
    padrao: () => resumoPadrao(numeros, periodo.semanas),
    simularFalha,
  });
  return { ...r.resultado, usouFallback: r.usouFallback, problemas: r.problemas, versao: VERSAO_RESUMO };
}
