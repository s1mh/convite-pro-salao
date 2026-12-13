// Quadro de regras do copiloto (seção 9): cada regra da campanha, em verde ou vermelho.
// A mesma função roda na tela (enquanto o restaurante edita) e no servidor (ao aprovar).
import { validarOfertas } from "./margem";
import { validarHorariosCampanha, NOMES_DIAS } from "./horario";
import type { Campanha, Financeiro, ItemCardapio, Ocupacao, Verificacao } from "./tipos";

export type CampanhaEditavel = Pick<
  Campanha,
  | "dias" | "hora_inicio" | "hora_fim" | "item_2por1" | "dois_por_um_so_no_horario" | "bonus_tipo" | "bonus_item"
  | "selos_cartela" | "premio_item" | "limite_diario" | "teto_diario"
>;

const inteiroPositivo = (n: number) => Number.isInteger(n) && n > 0;

export function validarCampanha(c: CampanhaEditavel, ocupacoes: Ocupacao[], cardapio: ItemCardapio[], f: Financeiro) {
  const temDias = c.dias.length > 0;
  const faixaOk = c.hora_inicio < c.hora_fim;
  const horarios = temDias && faixaOk ? validarHorariosCampanha(c, ocupacoes) : null;
  const naoOciosos = horarios?.porDia.filter((d) => !d.ociosa) ?? [];
  const ofertas = validarOfertas(c, cardapio, f);

  const verificacoes: Verificacao[] = [
    { regra: "dias", ok: temDias, detalhe: temDias ? "Pelo menos um dia escolhido" : "Escolha pelo menos um dia" },
    { regra: "faixa", ok: faixaOk, detalhe: faixaOk ? "Horário de início antes do fim" : "O horário de início precisa ser antes do fim" },
    {
      regra: "ocioso",
      ok: !!horarios?.ok,
      detalhe: !horarios
        ? "Escolha dias e horário"
        : horarios.ok
          ? "Todas as horas abaixo de 40% de ocupação"
          : `Acima de 40% na ${naoOciosos.map((d) => `${NOMES_DIAS[d.dia]} às ${d.foraDoLimite.map((h) => `${h.hora}h`).join(", ")}`).join("; ")}`,
    },
    ...ofertas.verificacoes,
    {
      regra: "limite_diario",
      ok: inteiroPositivo(c.limite_diario),
      detalhe: inteiroPositivo(c.limite_diario) ? `Até ${c.limite_diario} convites por dia` : "O limite de convites por dia precisa ser pelo menos 1",
    },
    {
      regra: "teto_diario",
      ok: inteiroPositivo(c.teto_diario),
      detalhe: inteiroPositivo(c.teto_diario) ? `Até ${c.teto_diario} benefícios usados por dia` : "O teto de benefícios por dia precisa ser pelo menos 1",
    },
  ];
  return { ok: verificacoes.every((v) => v.ok), margens: ofertas.margens, verificacoes };
}

// Só os campos que o restaurante edita, na mesma ordem: serve para comparar campanhas.
export const camposEditaveis = (c: CampanhaEditavel): CampanhaEditavel => ({
  dias: c.dias,
  hora_inicio: c.hora_inicio,
  hora_fim: c.hora_fim,
  item_2por1: c.item_2por1,
  dois_por_um_so_no_horario: c.dois_por_um_so_no_horario,
  bonus_tipo: c.bonus_tipo,
  bonus_item: c.bonus_item,
  selos_cartela: c.selos_cartela,
  premio_item: c.premio_item,
  limite_diario: c.limite_diario,
  teto_diario: c.teto_diario,
});
