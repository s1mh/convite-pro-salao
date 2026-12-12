// Regra comum às quatro funções de IA (seção 7):
// resposta em JSON validada com zod, conferência dos números, uma nova tentativa,
// texto padrão se falhar de novo, e registro de tudo em ai_logs.
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { z } from "zod";
import { db } from "@/lib/servidor/supabase";
import { clienteIA, MODELO, SemChaveIA } from "./cliente";
import { carregarPrompt, preencher } from "./prompts";
import { permitido } from "@/lib/servidor/limite";

export type ResultadoIA<T> = { resultado: T; usouFallback: boolean; problemas: string[] };

type Opcoes<T> = {
  tipo: "diagnostico" | "materiais" | "convite" | "resumo";
  versao: string;
  campos: Record<string, string | number>; // preenchem a mensagem do prompt
  esquema: z.ZodType<T>;
  conferir?: (r: T) => string[]; // problemas de conteúdo (números que não batem etc.)
  padrao: () => T; // texto padrão (fallback)
  maxTokens?: number;
  simularFalha?: boolean; // botão "Simular IA fora do ar" dos bastidores
};

// Tira o JSON da resposta, mesmo que venha dentro de ```json ... ```.
function extrairJson(texto: string): unknown {
  const inicio = texto.indexOf("{");
  const fim = texto.lastIndexOf("}");
  if (inicio < 0 || fim <= inicio) throw new Error("A resposta não tem JSON");
  return JSON.parse(texto.slice(inicio, fim + 1));
}

class LimiteIA extends Error {
  constructor() {
    super("Limite de chamadas por minuto atingido");
  }
}

class IAForaDoAr extends Error {
  constructor() {
    super("IA fora do ar (simulado na demo)");
  }
}

export async function chamarIA<T>(o: Opcoes<T>): Promise<ResultadoIA<T>> {
  const prompt = carregarPrompt(o.tipo, o.versao);
  const mensagem = preencher(prompt.mensagem, o.campos);
  const problemas: string[] = [];
  let ultimaSaida: string | null = null;
  let resultado: T | null = null;

  try {
    // Limite de chamadas: passou do limite, vai direto para o texto padrão.
    if (o.simularFalha) throw new IAForaDoAr();
    if (!(await permitido("ia"))) throw new LimiteIA();
    const cliente = await clienteIA();
    const mensagens: Anthropic.MessageParam[] = [{ role: "user", content: mensagem }];

    for (let tentativa = 1; tentativa <= 2 && resultado === null; tentativa++) {
      const resposta = await cliente.messages.create({
        model: MODELO,
        max_tokens: o.maxTokens ?? 2000,
        system: prompt.sistema,
        output_config: { effort: "low" }, // tarefas curtas: resposta rápida
        messages: mensagens,
      });
      const texto = resposta.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
      ultimaSaida = texto;

      const erros: string[] = [];
      if (resposta.stop_reason === "refusal") erros.push("A IA recusou o pedido");
      else if (resposta.stop_reason === "max_tokens" && !texto.includes("}")) erros.push("A resposta foi cortada antes do JSON (limite de tokens)");
      else {
        try {
          const lido = o.esquema.safeParse(extrairJson(texto));
          if (!lido.success) erros.push(...lido.error.issues.map((i) => `${i.path.join(".") || "resposta"}: ${i.message}`));
          else {
            const deConteudo = o.conferir?.(lido.data) ?? [];
            if (deConteudo.length === 0) resultado = lido.data;
            else erros.push(...deConteudo);
          }
        } catch (e) {
          erros.push(e instanceof Error ? e.message : "JSON inválido");
        }
      }
      if (erros.length) {
        problemas.push(...erros.map((e) => `Tentativa ${tentativa}: ${e}`));
        // Nova tentativa com o motivo do erro, para a IA corrigir.
        mensagens.push(
          { role: "assistant", content: texto || "(vazio)" },
          { role: "user", content: `A resposta não passou na validação:\n- ${erros.join("\n- ")}\nResponda de novo, só com o JSON no formato pedido, corrigindo esses pontos.` },
        );
      }
    }
  } catch (e) {
    problemas.push(e instanceof SemChaveIA || e instanceof LimiteIA || e instanceof IAForaDoAr ? e.message : `Erro na chamada: ${e instanceof Error ? e.message : String(e)}`);
  }

  const usouFallback = resultado === null;
  const final = resultado ?? o.padrao();

  // O log nunca derruba a tela.
  await db()
    .from("ai_logs")
    .insert({
      tipo: o.tipo,
      versao_prompt: `${o.tipo}.${o.versao}`,
      entrada: { campos: o.campos },
      saida: { bruta: ultimaSaida, usada: final as never },
      valido: !usouFallback,
      usou_fallback: usouFallback,
      modelo: MODELO,
      erro: problemas.length ? problemas.join("\n").slice(0, 2000) : null,
    })
    .then(({ error }) => error && console.error("ai_logs:", error.message));

  if (usouFallback) console.warn(`[IA ${o.tipo}] usando texto padrão:`, problemas.join(" | "));
  return { resultado: final, usouFallback, problemas };
}
