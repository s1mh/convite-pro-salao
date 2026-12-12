// 7.3 Mensagem personalizada do convite. Os dados já chegam validados pelas regras;
// a IA só escreve. Texto com valor, dia ou horário diferente é descartado.
import "server-only";
import { z } from "zod";
import { km, listaDias } from "@/lib/formato";
import { textoPadraoConvite, type DadosConvite } from "@/lib/textos/convite";
import { conferirTexto } from "./conferir";
import { chamarIA } from "./executar";

export const VERSAO_CONVITE = "v2";

const esquema = z.object({
  titulo: z.string().min(3).max(50, "o título passou de 50 caracteres; encurte"),
  texto: z.string().min(10).max(160, "o texto passou de 160 caracteres; encurte"),
});

export async function escreverConvite(d: DadosConvite & { restaurante: string; pratoFavorito: string | null }, origem: "pos_pedido" | "qr_mesa") {
  const { resultado, usouFallback } = await chamarIA({
    tipo: "convite",
    versao: VERSAO_CONVITE,
    campos: {
      primeiro_nome: d.primeiroNome,
      prato_favorito: d.pratoFavorito ?? "não sabemos",
      restaurante: d.restaurante,
      distancia: origem === "qr_mesa" ? "não informar (o cliente já está no salão)" : km(d.distanciaKm),
      dias: listaDias(d.dias),
      hora_inicio: d.horaInicio,
      hora_fim: d.horaFim,
      desconto: d.desconto,
      situacao:
        origem === "qr_mesa"
          ? "O cliente está no salão agora. O convite é para ele voltar em outro dia, no horário acima."
          : "O cliente acabou de pedir delivery deste restaurante. O convite é para conhecer o salão em outro dia, no horário acima.",
    },
    esquema,
    conferir: (c) =>
      conferirTexto(
        `${c.titulo} ${c.texto}`,
        { desconto: d.desconto, dias: d.dias, horaInicio: d.horaInicio, horaFim: d.horaFim, distanciaKm: origem === "qr_mesa" ? undefined : d.distanciaKm },
        { semPressao: true },
      ),
    padrao: () => textoPadraoConvite(d, origem),
  });
  return { ...resultado, usouFallback };
}
