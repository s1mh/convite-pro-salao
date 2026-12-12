// Cenários da demo (seção 9). Cada visitante ganha a sua cópia do cliente de cada cenário,
// então um testador não atrapalha o outro. Arquivo sem segredo: roda no servidor e no navegador.

export type IdCenario = "lucas" | "carla" | "rafael" | "bia" | "pico";

export type Cenario = {
  id: IdCenario;
  numero: number;
  nome: string;
  cliente: string;
  base: string; // cliente do seed copiado para o visitante
  prova: string;
  // Relógio inicial: null = hora real.
  relogio: null | { dia: number; hora: number; minuto: number };
  // Onde o cenário começa: "app" (tela de início) ou "qr" (já sentado, escaneando o QR do salão).
  comeca: "app" | "qr";
};

export const CENARIOS: Record<IdCenario, Cenario> = {
  lucas: {
    id: "lucas", numero: 1, nome: "Primeira visita", cliente: "Lucas", base: "cli_lucas",
    prova: "O caminho principal: convite com 2 por 1 e bônus", relogio: null, comeca: "app",
  },
  carla: {
    id: "carla", numero: 2, nome: "Volta", cliente: "Carla", base: "cli_carla",
    prova: "Convite de volta: faltam 3 selos, sem 2 por 1", relogio: null, comeca: "app",
  },
  rafael: {
    id: "rafael", numero: 3, nome: "Chegou sem convite", cliente: "Rafael", base: "cli_rafael",
    prova: "QR do salão: ganha o selo e o convite de volta, sem gastar o 2 por 1",
    relogio: { dia: 6, hora: 13, minuto: 10 }, comeca: "qr",
  },
  bia: {
    id: "bia", numero: 4, nome: "Não recebe convite", cliente: "Bia", base: "cli_bia",
    prova: "Grupo de controle: o convite não aparece", relogio: null, comeca: "app",
  },
  pico: {
    id: "pico", numero: 5, nome: "Horário de pico", cliente: "Lucas", base: "cli_lucas",
    prova: "Sexta 20h: selo sim, cortesia não, 2 por 1 guardado",
    relogio: { dia: 5, hora: 20, minuto: 0 }, comeca: "app",
  },
};

export const LISTA_CENARIOS = Object.values(CENARIOS);

export function lerCenario(valor: string | undefined): IdCenario {
  return valor && valor in CENARIOS ? (valor as IdCenario) : "lucas";
}

// Falhas testáveis pelos bastidores (seção 9). Valem para a próxima tentativa de check-in.
export type Falha = "palavra_errada" | "gps_longe" | "dois_por_um_usado";
export const FALHAS: Record<Falha, string> = {
  palavra_errada: "Palavra do dia errada",
  gps_longe: "Check-in longe do restaurante (GPS)",
  dois_por_um_usado: "2 por 1 já usado",
};
export const COOKIE_FALHA = "falha_demo";
export const COOKIE_IA_FORA = "ia_fora_demo"; // "1": simula a IA fora do ar (vale até desligar)
export const COOKIE_RECUSA = "ultima_recusa"; // última recusa de check-in, para os bastidores explicarem
export function lerFalha(valor: string | undefined): Falha | null {
  return valor && valor in FALHAS ? (valor as Falha) : null;
}

// Etapas do fluxo do cliente, usadas pelo roteiro guiado para saber em que passo a pessoa está.
export type Etapa =
  | "inicio" | "pedido" | "acompanhamento" | "comer_fora" | "comer_fora_salvo"
  | "checkin" | "sucesso" | "beneficio" | "perfil";
