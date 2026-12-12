// O que os textos da IA podem citar de uma campanha (dias, horários, itens e benefícios),
// no formato da conferência (lib/ia/conferir.ts). Usado pelos materiais e pelo convite.
import type { Campanha, ItemCardapio } from "@/lib/regras/tipos";
import type { OfertasConferidas } from "./conferir";

export function ofertasDaCampanha(c: Campanha, cardapio: ItemCardapio[], extra: Partial<OfertasConferidas> = {}): OfertasConferidas {
  const daCampanha = [c.item_2por1, c.premio_item, c.bonus_item].filter((id): id is string => !!id);
  return {
    dias: c.dias,
    horaInicio: c.hora_inicio,
    horaFim: c.hora_fim,
    itens: cardapio.filter((i) => daCampanha.includes(i.id)).map((i) => i.nome),
    outrosItens: cardapio.filter((i) => !daCampanha.includes(i.id)).map((i) => i.nome),
    dois_por_um: true,
    cortesia: c.bonus_tipo === "cortesia",
    selo_dobro: c.bonus_tipo === "selo_dobro",
    numeros: [c.selos_cartela],
    ...extra,
  };
}

export function nomesDaCampanha(c: Campanha, cardapio: ItemCardapio[]) {
  const nome = (id: string | null) => cardapio.find((i) => i.id === id)?.nome ?? "";
  return {
    prato: nome(c.item_2por1),
    premio: nome(c.premio_item),
    bonus: c.bonus_tipo === "cortesia" ? `${nome(c.bonus_item)} de cortesia na compra de um prato` : "selo em dobro no check-in",
  };
}
