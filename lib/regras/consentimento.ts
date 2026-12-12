// 6.7 Consentimento (LGPD): dois aceites separados, e o benefício nunca depende do opcional.
import { REGRAS } from "./config";

export const TEXTOS_CONSENTIMENTO = {
  versao: REGRAS.consentimento.versaoTexto,
  registroVisita: "Registrar minha visita neste restaurante para usar os benefícios do Comer Fora.",
  marketing: "Quero receber ofertas deste restaurante pelo iFood. (opcional)",
};

export type Consentimento = { registro_visita: boolean; marketing: boolean };

export function avaliarConsentimento(c: Consentimento, agora: Date) {
  return {
    podeUsarBeneficio: c.registro_visita, // o marketing não entra aqui, de propósito
    registro: {
      versao_texto: TEXTOS_CONSENTIMENTO.versao,
      registro_visita: c.registro_visita,
      marketing: c.marketing,
      aceito_em: agora.toISOString(),
    },
  };
}
