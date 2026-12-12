// 7.2 Materiais do salão: roteiro do garçom, recado do restaurante e mensagem de CRM.
// O display impresso da mesa vem no kit do iFood e é fixo: não sai daqui.
// Qualquer dia, horário, item ou benefício que não bata com a campanha descarta o texto.
import "server-only";
import { z } from "zod";
import { faixaHoras, listaDias } from "@/lib/formato";
import type { Campanha, ItemCardapio } from "@/lib/regras/tipos";
import type { Restaurante } from "@/lib/servidor/dados";
import type { MateriaisSalao } from "@/lib/servidor/restaurante";
import { conferirTexto, contarFrases, usaDiaRelativo } from "./conferir";
import { chamarIA } from "./executar";
import { nomesDaCampanha, ofertasDaCampanha } from "./ofertas";

export const VERSAO_MATERIAIS = "v4";
export const LIMITES_MATERIAIS = { roteiro_garcom: 320, recado: 140, crm: 160 };

const esquema = z.object({
  roteiro_garcom: z.string().min(10).max(LIMITES_MATERIAIS.roteiro_garcom, "o roteiro passou de 320 caracteres; encurte"),
  recado: z.string().min(10).max(LIMITES_MATERIAIS.recado, "o recado passou de 140 caracteres; encurte"),
  crm: z.string().min(10).max(LIMITES_MATERIAIS.crm, "a mensagem de CRM passou de 160 caracteres; encurte"),
});

// Quem assina o recado. Dona Márcia é a persona fictícia da Cantina Nonna Rosa.
export const assinatura = (r: Restaurante) => (r.id === "rest_nonna_rosa" ? "Dona Márcia" : `Equipe ${r.nome}`);

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const minuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

export function materiaisPadrao(r: Restaurante, c: Campanha, cardapio: ItemCardapio[]) {
  const n = nomesDaCampanha(c, cardapio);
  const quando = `${listaDias(c.dias)}, das ${faixaHoras(c.hora_inicio, c.hora_fim)}`;
  const palavra = r.usa_palavra_do_dia ? " Na hora do check-in, eu passo a palavra do dia." : "";
  return {
    roteiro_garcom: `Você usa o iFood? Fazendo check-in pelo QR da mesa, você junta selos e ganha ${minuscula(n.premio)} na cartela completa.${palavra}`,
    recado: `Obrigada por vir! É uma alegria ter você no nosso salão. ${assinatura(r)}`.slice(0, LIMITES_MATERIAIS.recado),
    crm: `Sua cartela na ${r.nome} continua aqui. ${maiuscula(quando)}, ${minuscula(n.bonus)}.`.slice(0, LIMITES_MATERIAIS.crm),
  };
}

export async function gerarMateriais(r: Restaurante, c: Campanha, cardapio: ItemCardapio[], simularFalha = false): Promise<MateriaisSalao & { problemas: string[] }> {
  const n = nomesDaCampanha(c, cardapio);
  const ofertas = ofertasDaCampanha(c, cardapio);
  const { resultado, usouFallback, problemas } = await chamarIA({
    tipo: "materiais",
    versao: VERSAO_MATERIAIS,
    simularFalha,
    campos: {
      nome: r.nome,
      categoria: r.categoria,
      dona: assinatura(r),
      dias: listaDias(c.dias),
      hora_inicio: c.hora_inicio,
      hora_fim: c.hora_fim,
      item_2por1: n.prato,
      bonus: n.bonus,
      selos: c.selos_cartela,
      premio: n.premio,
      palavra_do_dia: r.usa_palavra_do_dia ? "sim, o garçom fala a palavra e o cliente digita no app" : "não usa",
    },
    esquema,
    conferir: (m) => [
      ...conferirTexto(m.roteiro_garcom, ofertas).map((p) => `roteiro_garcom: ${p}`),
      ...conferirTexto(m.recado, ofertas).map((p) => `recado: ${p}`),
      ...conferirTexto(m.crm, ofertas, { semPressao: true }).map((p) => `crm: ${p}`),
      ...(contarFrases(m.roteiro_garcom) > 3 ? ["roteiro_garcom: mais de 3 frases"] : []),
      ...(m.recado.includes(assinatura(r).split(" ").pop()!) ? [] : [`recado: precisa ser assinado por ${assinatura(r)}`]),
      ...(["roteiro_garcom", "recado", "crm"] as const)
        .filter((k) => usaDiaRelativo(m[k]))
        .map((k) => `${k}: não use "hoje" ou "amanhã"; o texto é usado em qualquer dia`),
    ],
    padrao: () => materiaisPadrao(r, c, cardapio),
  });
  return { ...resultado, usou_fallback: usouFallback, versao: `materiais.${VERSAO_MATERIAIS}`, gerado_em: new Date().toISOString(), problemas };
}
