// 6.5 Check-in e uso do desconto (antifraude).
import { REGRAS } from "./config";
import { dentroDaJanela, NOMES_DIAS, proximaJanela } from "./horario";
import type { Campanha } from "./tipos";

export type EntradaCheckin = {
  agora: Date;
  restauranteDaMesa: string;
  consentiuRegistroVisita: boolean; // consentimento obrigatório (6.7)
  convite: { status: "mostrado" | "aceito" | "usado" | "expirado" | "recusado"; expira_em: string } | null;
  campanha: Campanha | null; // campanha do convite
  jaUsouNestaCampanha: boolean;
  usosHojeNoRestaurante: number;
  contasNoAparelhoHoje: number; // contas diferentes neste aparelho hoje, contando esta
};

export type Motivo =
  | "sem_consentimento"
  | "sem_convite"
  | "convite_de_outro_restaurante"
  | "convite_invalido"
  | "convite_expirado"
  | "campanha_inativa"
  | "fora_do_horario"
  | "ja_usou"
  | "teto_diario"
  | "suspeito"
  | "desconto_aplicado";

export type ResultadoCheckin = {
  registrarVisita: boolean;
  aplicarDesconto: boolean;
  suspeito: boolean;
  emHorarioOcioso: boolean;
  motivo: Motivo;
  mensagem: string;
};

const horaTexto = (h: number) => `${h}h`;

export function avaliarCheckin(e: EntradaCheckin): ResultadoCheckin {
  const suspeito = e.contasNoAparelhoHoje > REGRAS.checkin.contasPorAparelhoPorDia;
  const emHorarioOcioso = !!e.campanha && dentroDaJanela(e.agora, e.campanha);
  const base = { registrarVisita: true, aplicarDesconto: false, suspeito, emHorarioOcioso };

  // Sem o consentimento obrigatório, nada é registrado.
  if (!e.consentiuRegistroVisita) {
    return { ...base, registrarVisita: false, motivo: "sem_consentimento", mensagem: "Para usar o desconto, precisamos registrar a sua visita." };
  }
  if (!e.convite || !e.campanha) {
    return { ...base, motivo: "sem_convite", mensagem: "Que bom te ver por aqui! Sua visita foi registrada." };
  }
  if (e.campanha.restaurant_id !== e.restauranteDaMesa) {
    return { ...base, motivo: "convite_de_outro_restaurante", mensagem: "Este convite é de outro restaurante." };
  }
  if (e.convite.status === "usado" || e.jaUsouNestaCampanha) {
    return { ...base, motivo: "ja_usou", mensagem: "Você já usou este convite. Ele vale uma vez por pessoa." };
  }
  if (e.convite.status === "recusado") {
    return { ...base, motivo: "convite_invalido", mensagem: "Este convite não está mais disponível." };
  }
  if (e.convite.status === "expirado" || new Date(e.convite.expira_em) <= e.agora) {
    return { ...base, motivo: "convite_expirado", mensagem: "Este convite já venceu." };
  }
  if (e.campanha.status !== "ativa") {
    return { ...base, motivo: "campanha_inativa", mensagem: "Esta campanha está pausada no momento." };
  }
  if (!emHorarioOcioso) {
    const prox = proximaJanela(e.agora, e.campanha);
    const quando = prox
      ? ` O próximo é ${NOMES_DIAS[prox.dia]}, das ${horaTexto(e.campanha.hora_inicio)} às ${horaTexto(e.campanha.hora_fim)}.`
      : "";
    return {
      ...base,
      motivo: "fora_do_horario",
      mensagem: `Sua visita foi registrada, mas o desconto vale só nos horários do convite.${quando}`,
    };
  }
  if (e.usosHojeNoRestaurante >= e.campanha.teto_diario_usos) {
    return { ...base, motivo: "teto_diario", mensagem: "Os descontos de hoje já acabaram. Volte em outro dia do convite!" };
  }
  if (suspeito && REGRAS.checkin.suspeitoBloqueiaDesconto) {
    return { ...base, motivo: "suspeito", mensagem: "Não conseguimos aplicar o desconto agora. Fale com o atendente." };
  }
  return { ...base, aplicarDesconto: true, motivo: "desconto_aplicado", mensagem: `Desconto de R$ ${e.campanha.desconto_reais} aplicado!` };
}
