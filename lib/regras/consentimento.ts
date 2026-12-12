// 6.7 Consentimento (LGPD): dois aceites separados, e o desconto nunca depende do opcional.
import { REGRAS } from "./config";

export const TEXTOS_CONSENTIMENTO = {
  versao: REGRAS.consentimento.versaoTexto,
  registroVisita: "Registrar minha visita neste restaurante para aplicar o desconto do convite.",
  marketing: "Quero receber ofertas deste restaurante pelo iFood. (opcional)",
};

export type Consentimento = { registro_visita: boolean; marketing: boolean };

export function avaliarConsentimento(c: Consentimento, agora: Date) {
  return {
    podeUsarDesconto: c.registro_visita, // o marketing não entra aqui, de propósito
    registro: {
      versao_texto: TEXTOS_CONSENTIMENTO.versao,
      registro_visita: c.registro_visita,
      marketing: c.marketing,
      aceito_em: agora.toISOString(),
    },
  };
}
