// 7.2 Materiais do salão: display de mesa, roteiro do garçom e post.
// Qualquer valor, dia ou horário que não bata com a campanha descarta o texto.
import "server-only";
import { z } from "zod";
import { faixaHoras, listaDias, reais } from "@/lib/formato";
import type { Campanha } from "@/lib/regras/tipos";
import type { Restaurante } from "@/lib/servidor/dados";
import { conferirTexto, contarFrases, usaDiaRelativo } from "./conferir";
import { chamarIA } from "./executar";

export const VERSAO_MATERIAIS = "v2";

const esquema = z.object({
  display_mesa: z.string().min(10).max(120, "passou de 120 caracteres; encurte"),
  roteiro_garcom: z.string().min(10).max(320, "passou de 320 caracteres; encurte"),
  post: z.string().min(10).max(280, "passou de 280 caracteres; encurte"),
});
export type Materiais = z.infer<typeof esquema> & { usou_fallback: boolean; versao: string; gerado_em: string };

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function materiaisPadrao(r: Restaurante, c: Campanha) {
  const quando = `${listaDias(c.dias)}, das ${faixaHoras(c.hora_inicio, c.hora_fim)}`;
  return {
    display_mesa: `${maiuscula(quando)}: check-in pelo QR no app do iFood e ${reais(c.desconto_reais)} off na conta.`,
    roteiro_garcom: `Vocês já usam o iFood? É só apontar a câmera pro QR da mesa e fazer o check-in. Na ${quando}, isso dá ${reais(c.desconto_reais)} de desconto na conta.`,
    post: `Salão tranquilo e mesa sobrando: na ${quando}, quem faz check-in pelo QR da mesa no app do iFood ganha ${reais(c.desconto_reais)} de desconto na conta. Te esperamos na ${r.nome}!`,
  };
}

export async function gerarMateriais(r: Restaurante, c: Campanha): Promise<Materiais> {
  const dados = { desconto: c.desconto_reais, dias: c.dias, horaInicio: c.hora_inicio, horaFim: c.hora_fim };
  const { resultado, usouFallback } = await chamarIA({
    tipo: "materiais",
    versao: VERSAO_MATERIAIS,
    campos: { nome: r.nome, categoria: r.categoria, dias: listaDias(c.dias), hora_inicio: c.hora_inicio, hora_fim: c.hora_fim, desconto: c.desconto_reais },
    esquema,
    conferir: (m) => [
      ...conferirTexto(m.display_mesa, dados).map((p) => `display_mesa: ${p}`),
      ...conferirTexto(m.roteiro_garcom, dados).map((p) => `roteiro_garcom: ${p}`),
      ...conferirTexto(m.post, dados).map((p) => `post: ${p}`),
      ...(contarFrases(m.roteiro_garcom) > 3 ? ["roteiro_garcom: mais de 3 frases"] : []),
      ...(/#\w/.test(m.post) ? ["post: não use hashtags"] : []),
      ...(["display_mesa", "roteiro_garcom", "post"] as const)
        .filter((k) => usaDiaRelativo(m[k]))
        .map((k) => `${k}: não use "hoje" ou "amanhã"; o material é usado em qualquer dia, cite só os dias da campanha`),
    ],
    padrao: () => materiaisPadrao(r, c),
  });
  return { ...resultado, usou_fallback: usouFallback, versao: VERSAO_MATERIAIS, gerado_em: new Date().toISOString() };
}
