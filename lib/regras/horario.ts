// 6.1 Horário ocioso e pico, e tudo que depende de dia e hora no fuso de São Paulo.
import { REGRAS } from "./config";
import type { Campanha, DiaSemana, Ocupacao } from "./tipos";

export const NOMES_DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"] as const;
const DIA_DO_INGLES: Record<string, DiaSemana> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const DIA_MS = 24 * 60 * 60 * 1000;

export type Classificacao = "ocioso" | "normal" | "pico";

export function classificarOcupacao(ocupacao: number): Classificacao {
  if (ocupacao < REGRAS.ocupacao.ociosoAbaixoDe) return "ocioso";
  if (ocupacao >= REGRAS.ocupacao.picoAPartirDe) return "pico";
  return "normal";
}

const formatador = new Intl.DateTimeFormat("en-US", {
  timeZone: REGRAS.fuso,
  weekday: "short",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZoneName: "longOffset",
});

// Dia da semana, hora e data de um momento, no fuso de São Paulo.
export function momentoLocal(momento: Date) {
  const p = Object.fromEntries(formatador.formatToParts(momento).map((x) => [x.type, x.value]));
  return {
    dia: DIA_DO_INGLES[p.weekday],
    hora: Number(p.hour),
    minuto: Number(p.minute),
    data: `${p.year}-${p.month}-${p.day}`, // AAAA-MM-DD
    deslocamento: p.timeZoneName === "GMT" ? "+00:00" : p.timeZoneName.replace("GMT", ""), // ex.: -03:00
  };
}

// Momento exato de uma data local (AAAA-MM-DD) e hora, no fuso de São Paulo.
export function instanteLocal(data: string, hora: number) {
  const aproximado = new Date(`${data}T12:00:00Z`);
  const { deslocamento } = momentoLocal(aproximado);
  const base = new Date(`${data}T00:00:00${deslocamento}`);
  return new Date(base.getTime() + hora * 60 * 60 * 1000);
}

// Uma faixa só é ociosa se CADA hora dela estiver abaixo do limite (decisão do Samuel).
// Hora sem dado de ocupação não conta como ociosa.
export function verificarFaixa(ocupacoes: Ocupacao[], dia: number, horaInicio: number, horaFim: number) {
  const horas = [];
  for (let h = horaInicio; h < horaFim; h++) {
    const o = ocupacoes.find((x) => x.dia_semana === dia && x.hora === h);
    horas.push({ hora: h, ocupacao: o?.ocupacao_media ?? null, classificacao: o ? classificarOcupacao(o.ocupacao_media) : null });
  }
  const foraDoLimite = horas.filter((h) => h.classificacao !== "ocioso");
  return { ociosa: horas.length > 0 && foraDoLimite.length === 0, temPico: horas.some((h) => h.classificacao === "pico"), horas, foraDoLimite };
}

// Todas as faixas ociosas da semana, juntando horas seguidas (para o mapa de calor e o copiloto).
export function faixasOciosas(ocupacoes: Ocupacao[]) {
  const faixas: { dia_semana: number; hora_inicio: number; hora_fim: number; ocupacao_media: number }[] = [];
  for (let dia = 0; dia < 7; dia++) {
    const doDia = ocupacoes.filter((o) => o.dia_semana === dia).sort((a, b) => a.hora - b.hora);
    let atual: { horas: number[]; soma: number } | null = null;
    const fechar = () => {
      if (!atual) return;
      faixas.push({
        dia_semana: dia,
        hora_inicio: atual.horas[0],
        hora_fim: atual.horas[atual.horas.length - 1] + 1,
        ocupacao_media: Math.round((atual.soma / atual.horas.length) * 1000) / 1000,
      });
      atual = null;
    };
    for (const o of doDia) {
      const continua = atual && atual.horas[atual.horas.length - 1] === o.hora - 1;
      if (classificarOcupacao(o.ocupacao_media) === "ocioso") {
        if (!continua) fechar();
        atual ??= { horas: [], soma: 0 };
        atual.horas.push(o.hora);
        atual.soma += o.ocupacao_media;
      } else fechar();
    }
    fechar();
  }
  return faixas;
}

// Valida os horários de uma campanha contra a ocupação: todos os dias e horas precisam ser ociosos.
export function validarHorariosCampanha(campanha: Pick<Campanha, "dias" | "hora_inicio" | "hora_fim">, ocupacoes: Ocupacao[]) {
  const porDia = campanha.dias.map((dia) => ({ dia, ...verificarFaixa(ocupacoes, dia, campanha.hora_inicio, campanha.hora_fim) }));
  return {
    ok: campanha.dias.length > 0 && porDia.every((d) => d.ociosa),
    semPico: porDia.every((d) => !d.temPico),
    porDia,
  };
}

// Último momento em que a campanha vale: aprovação + validade.
export function fimDaValidade(campanha: Pick<Campanha, "aprovada_em" | "validade_dias">) {
  if (!campanha.aprovada_em) return null;
  return new Date(new Date(campanha.aprovada_em).getTime() + campanha.validade_dias * DIA_MS);
}

// O momento está dentro da janela da campanha (dia e hora certos)?
export function dentroDaJanela(momento: Date, campanha: Pick<Campanha, "dias" | "hora_inicio" | "hora_fim">) {
  const { dia, hora } = momentoLocal(momento);
  return campanha.dias.includes(dia) && hora >= campanha.hora_inicio && hora < campanha.hora_fim;
}

// Próxima janela da campanha a partir de agora, dentro do horizonte e da validade.
export function proximaJanela(
  agora: Date,
  campanha: Pick<Campanha, "dias" | "hora_inicio" | "hora_fim" | "aprovada_em" | "validade_dias">,
  horizonteDias: number = REGRAS.convite.horizonteDias,
) {
  const fim = fimDaValidade(campanha);
  for (let d = 0; d < horizonteDias; d++) {
    const { data, dia } = momentoLocal(new Date(agora.getTime() + d * DIA_MS));
    if (!campanha.dias.includes(dia)) continue;
    const inicioJanela = instanteLocal(data, campanha.hora_inicio);
    const fimJanela = instanteLocal(data, campanha.hora_fim);
    if (fimJanela <= agora) continue;
    if (fim && inicioJanela >= fim) return null;
    return { dia, data, inicio: inicioJanela, fim: fimJanela };
  }
  return null;
}
