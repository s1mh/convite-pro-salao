// 6.5 Check-in, uso dos benefícios, selos e cartela (fluxo do restaurante independente).
// Função pura: recebe o que o servidor leu do banco e diz o que registrar e o que mostrar
// na tela "Mostre a tela ao atendente". Nada aqui depende da IA.
import { REGRAS } from "./config";
import { dentroDaJanela, NOMES_DIAS, proximaJanela } from "./horario";
import type { Campanha, TipoBeneficio, TipoConvite } from "./tipos";

// Duas portas de check-in: o QR fixo da mesa (já prova a presença) ou o botão
// "Check-in" na página do restaurante, que confere a distância pelo GPS.
export type Porta =
  | { tipo: "qr_mesa"; tokenValido: boolean; qrDoRestaurante: boolean }
  | { tipo: "botao_app"; distanciaM: number };

export type BeneficioSalvo = {
  tipo: TipoConvite;
  status: "mostrado" | "salvo" | "usado" | "expirado";
  expira_em: string;
};

export type EntradaCheckin = {
  agora: Date;
  restaurante: { usa_palavra_do_dia: boolean; raio_gps_m: number };
  porta: Porta;
  // Palavra do dia: nula quando o restaurante não usa.
  palavra: { correta: boolean; tentativasHoje: number } | null; // tentativas ANTES desta
  consentiuRegistroVisita: boolean; // obrigatório (6.7); o opcional de marketing não entra aqui
  campanha: Campanha | null; // campanha ativa do restaurante
  beneficioSalvo: BeneficioSalvo | null; // o convite que o cliente salvou, se houver
  jaUsouDoisPorUm: boolean; // neste restaurante, em qualquer época
  jaFezCheckinHoje: boolean; // neste restaurante
  usosHojeNoRestaurante: number; // benefícios já mostrados hoje (teto diário)
  contasNoAparelhoHoje: number; // contas diferentes neste aparelho hoje, contando esta
  cartelaAberta: { selos: number; necessarios: number; valida_ate: string; premio_item?: string } | null;
};

export type Motivo =
  | "qr_invalido"
  | "qr_de_outro_restaurante"
  | "longe"
  | "palavra_errada"
  | "tentativas_esgotadas"
  | "sem_consentimento"
  | "checkin_feito";

export type ResultadoCheckin = {
  feito: boolean; // check-in registrado?
  motivo: Motivo;
  mensagem: string;
  suspeito: boolean;
  emHorarioOcioso: boolean;
  beneficios: TipoBeneficio[]; // o que o atendente aplica nesta visita
  avisos: string[]; // o que ficou para outra visita, e por quê
  selos: 0 | 1 | 2;
  cartela: { selosAntes: number; selosDepois: number; necessarios: number; completou: boolean; nova: boolean } | null;
  usarBeneficioSalvo: boolean; // marcar o convite como usado
  oferecerConviteDeVolta: boolean; // chegou sem convite: o servidor confere 6.2 e cria o convite de volta
};

const horaTexto = (h: number) => `${h}h`;

function recusa(motivo: Motivo, mensagem: string, suspeito: boolean): ResultadoCheckin {
  return {
    feito: false, motivo, mensagem, suspeito, emHorarioOcioso: false, beneficios: [], avisos: [],
    selos: 0, cartela: null, usarBeneficioSalvo: false, oferecerConviteDeVolta: false,
  };
}

export function avaliarCheckin(e: EntradaCheckin): ResultadoCheckin {
  const R = REGRAS.checkin;
  const suspeito = e.contasNoAparelhoHoje > R.contasPorAparelhoPorDia;

  // 1. Porta de entrada.
  if (e.porta.tipo === "qr_mesa") {
    if (!e.porta.tokenValido) return recusa("qr_invalido", "Este QR Code não é válido. Peça ajuda ao atendente.", suspeito);
    if (!e.porta.qrDoRestaurante) return recusa("qr_de_outro_restaurante", "Este QR Code é de outro restaurante.", suspeito);
  } else if (e.porta.distanciaM > e.restaurante.raio_gps_m) {
    return recusa("longe", "Parece que você não está no restaurante. Chegue até lá para usar seu benefício.", suspeito);
  }

  // 2. Palavra do dia (opcional por restaurante).
  if (e.restaurante.usa_palavra_do_dia) {
    if (!e.palavra || e.palavra.tentativasHoje >= R.tentativasPalavraPorDia)
      return recusa("tentativas_esgotadas", "Você já tentou muitas vezes hoje. Peça ajuda ao atendente.", suspeito);
    if (!e.palavra.correta) {
      const restam = R.tentativasPalavraPorDia - e.palavra.tentativasHoje - 1;
      return recusa(
        "palavra_errada",
        restam > 0 ? `Palavra do dia incorreta. Pergunte ao atendente. Você tem mais ${restam} tentativa(s).` : "Palavra do dia incorreta. Peça ajuda ao atendente.",
        suspeito,
      );
    }
  }

  // 3. Consentimento obrigatório para registrar a visita.
  if (!e.consentiuRegistroVisita) return recusa("sem_consentimento", "Para usar o benefício, precisamos registrar a sua visita.", suspeito);

  // 4. Check-in feito. Agora: benefícios, selos e cartela.
  const c = e.campanha && e.campanha.status === "ativa" ? e.campanha : null;
  const noHorario = !!c && dentroDaJanela(e.agora, c);
  const beneficios: TipoBeneficio[] = [];
  const avisos: string[] = [];
  let usarBeneficioSalvo = false;
  const salvo = e.beneficioSalvo;
  const salvoValido = !!salvo && salvo.status !== "usado" && salvo.status !== "expirado" && new Date(salvo.expira_em) > e.agora;

  const quandoVale = () => {
    if (!c) return "";
    const p = proximaJanela(e.agora, c);
    return p ? ` Vale na ${NOMES_DIAS[p.dia]}, das ${horaTexto(c.hora_inicio)} às ${horaTexto(c.hora_fim)}.` : "";
  };

  if (c) {
    const tetoAtingido = e.usosHojeNoRestaurante >= c.teto_diario;

    // 2 por 1: só com o benefício salvo de primeira visita (quem chega sem convite já
    // decidiu vir e não gasta). Uma vez por cliente por restaurante.
    if (salvoValido && salvo!.tipo === "primeira_visita") {
      if (e.jaUsouDoisPorUm) avisos.push("O 2 por 1 vale uma vez por cliente e já foi usado.");
      else if (c.dois_por_um_so_no_horario && !noHorario) avisos.push(`O 2 por 1 fica guardado para os horários do convite.${quandoVale()}`);
      else if (tetoAtingido) avisos.push("Os benefícios de hoje já acabaram. O 2 por 1 fica guardado para outro dia.");
      else {
        beneficios.push("dois_por_um");
        usarBeneficioSalvo = true;
      }
    }

    // Bônus do horário tranquilo: só nos horários do convite, uma vez por dia.
    if (c.bonus_tipo === "cortesia") {
      if (!noHorario) avisos.push(`A cortesia vale só nos horários tranquilos.${quandoVale()}`);
      else if (e.jaFezCheckinHoje) avisos.push("A cortesia vale uma vez por dia.");
      else if (tetoAtingido) avisos.push("As cortesias de hoje já acabaram.");
      else beneficios.push("cortesia");
    }
    // Volta no horário: o convite de volta também conta como usado.
    if (salvoValido && salvo!.tipo === "volta" && noHorario) usarBeneficioSalvo = true;
  }

  // Selo: um por dia por restaurante; dois no horário tranquilo se o bônus for selo em dobro.
  let selos: 0 | 1 | 2 = 0;
  let cartela: ResultadoCheckin["cartela"] = null;
  if (c) {
    if (e.jaFezCheckinHoje) avisos.push("Você já ganhou o selo de hoje.");
    else selos = c.bonus_tipo === "selo_dobro" && noHorario ? 2 : 1;

    const aberta = e.cartelaAberta && new Date(e.cartelaAberta.valida_ate) > e.agora ? e.cartelaAberta : null;
    const necessarios = aberta?.necessarios ?? c.selos_cartela;
    const antes = aberta?.selos ?? 0;
    // O selo que passa do necessário não vai para a próxima cartela (decisão do Samuel).
    const depois = Math.min(necessarios, antes + selos);
    const completou = selos > 0 && depois >= necessarios;
    cartela = { selosAntes: antes, selosDepois: depois, necessarios, completou, nova: !aberta };
    // Prêmio: liberado na visita do último selo e usado na hora. Fora do teto diário: já foi conquistado.
    if (completou) beneficios.push("premio");
  }

  return {
    feito: true,
    motivo: "checkin_feito",
    mensagem: beneficios.length ? "Mostre a tela ao atendente" : "Check-in realizado",
    suspeito,
    emHorarioOcioso: noHorario,
    beneficios,
    avisos,
    selos,
    cartela,
    usarBeneficioSalvo,
    oferecerConviteDeVolta: !salvoValido && !!c,
  };
}

// Data de validade de uma cartela nova: 3 meses depois do primeiro selo.
export function validadeCartela(inicio: Date) {
  const d = new Date(inicio);
  d.setMonth(d.getMonth() + REGRAS.cartela.validadeMeses);
  return d;
}

// Data de validade de um benefício salvo.
export function validadeBeneficio(salvoEm: Date) {
  return new Date(salvoEm.getTime() + REGRAS.convite.validadeBeneficioDias * 24 * 60 * 60 * 1000);
}
