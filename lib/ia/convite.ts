// 7.3 Mensagem do convite. Oferta, dias e horários já chegam validados pelas regras;
// a IA só escreve. Texto que cite outra coisa é descartado e vale o texto padrão.
import "server-only";
import { z } from "zod";
import { listaDias } from "@/lib/formato";
import type { Campanha, ItemCardapio } from "@/lib/regras/tipos";
import { LIMITES_CONVITE, textoPadraoConvite, type DadosConvite } from "@/lib/textos/convite";
import { conferirTexto } from "./conferir";
import { chamarIA } from "./executar";
import { nomesDaCampanha, ofertasDaCampanha } from "./ofertas";

export const VERSAO_CONVITE = "v3";

const esquema = z.object({
  titulo: z.string().min(3).max(LIMITES_CONVITE.titulo, "o título passou de 40 caracteres; encurte"),
  texto: z.string().min(10).max(LIMITES_CONVITE.texto, "o texto passou de 120 caracteres; encurte"),
});

export type OrigemTexto = { ia: boolean; versao: string; problemas: string[] };

export async function escreverConvite(d: DadosConvite, restaurante: string, c: Campanha, cardapio: ItemCardapio[], simularFalha = false) {
  const n = nomesDaCampanha(c, cardapio);
  const volta = d.tipo === "volta";
  const { resultado, usouFallback, problemas } = await chamarIA({
    tipo: "convite",
    versao: VERSAO_CONVITE,
    simularFalha,
    campos: {
      primeiro_nome: d.primeiroNome,
      restaurante,
      tipo: volta ? "volta (já veio ao salão e não terminou a cartela)" : "primeira visita (nunca foi ao salão)",
      oferta: volta ? `faltam ${d.faltamSelos} selos na cartela de ${c.selos_cartela} para ganhar ${n.premio}` : `2 por 1 na primeira visita: ${n.prato}`,
      bonus: n.bonus,
      dias: listaDias(d.dias),
      hora_inicio: d.horaInicio,
      hora_fim: d.horaFim,
    },
    esquema,
    conferir: (t) => {
      const erros = conferirTexto(
        `${t.titulo}. ${t.texto}`,
        ofertasDaCampanha(c, cardapio, { dois_por_um: !volta, numeros: [c.selos_cartela, ...(d.faltamSelos ? [d.faltamSelos] : [])] }),
        { semPressao: true },
      );
      if (/\b(vimos|sabemos|percebemos|notamos)\b/i.test(t.texto)) erros.push("Não diga que o app sabe o que o cliente pede");
      if (t.titulo.includes(d.primeiroNome)) erros.push("Não use o nome do cliente no título");
      return erros;
    },
    padrao: () => textoPadraoConvite(d),
  });
  const origem: OrigemTexto = { ia: !usouFallback, versao: `convite.${VERSAO_CONVITE}`, problemas };
  return { ...resultado, origem };
}
