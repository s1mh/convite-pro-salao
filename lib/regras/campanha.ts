// Quadro de regras do copiloto (seção 9): cada regra da campanha, em verde ou vermelho.
// A mesma função roda na tela (enquanto o restaurante edita) e no servidor (ao aprovar).
import { validarDesconto, type Financeiro } from "./desconto";
import { validarHorariosCampanha, NOMES_DIAS } from "./horario";
import type { Campanha, Ocupacao, Verificacao } from "./tipos";

export type CampanhaEditavel = Pick<
  Campanha,
  "dias" | "hora_inicio" | "hora_fim" | "desconto_reais" | "desconto_maximo" | "validade_dias" | "limite_diario" | "teto_diario_usos"
>;

const inteiroPositivo = (n: number) => Number.isInteger(n) && n > 0;

export function validarCampanha(c: CampanhaEditavel, ocupacoes: Ocupacao[], f: Financeiro) {
  const temDias = c.dias.length > 0;
  const faixaOk = c.hora_inicio < c.hora_fim;
  const horarios = temDias && faixaOk ? validarHorariosCampanha(c, ocupacoes) : null;
  const naoOciosos = horarios?.porDia.filter((d) => !d.ociosa) ?? [];
  const desconto = validarDesconto(c.desconto_reais, c.desconto_maximo, f);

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
    {
      regra: "sem_pico",
      ok: !!horarios?.semPico,
      detalhe: !horarios ? "Escolha dias e horário" : horarios.semPico ? "Nenhum horário de pico (75% ou mais)" : "Inclui horário de pico (75% ou mais)",
    },
    ...desconto.verificacoes,
    { regra: "validade", ok: inteiroPositivo(c.validade_dias), detalhe: inteiroPositivo(c.validade_dias) ? `Vale por ${c.validade_dias} dias` : "A validade precisa ser de pelo menos 1 dia" },
    {
      regra: "limite_diario",
      ok: inteiroPositivo(c.limite_diario),
      detalhe: inteiroPositivo(c.limite_diario) ? `Até ${c.limite_diario} convites por dia` : "O limite de convites por dia precisa ser pelo menos 1",
    },
    {
      regra: "teto_diario",
      ok: inteiroPositivo(c.teto_diario_usos),
      detalhe: inteiroPositivo(c.teto_diario_usos) ? `Até ${c.teto_diario_usos} descontos usados por dia` : "O teto de descontos por dia precisa ser pelo menos 1",
    },
  ];
  return { ok: verificacoes.every((v) => v.ok), margem: desconto.margem, verificacoes };
}
