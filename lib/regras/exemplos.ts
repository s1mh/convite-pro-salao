// Dados fixos usados nos testes das regras. Mesmos números da demo.
import type { Campanha, Ocupacao } from "./tipos";

// 11/12/2026 é sexta. 15/12 é terça e 16/12 é quarta.
export const em = (iso: string) => new Date(iso);

export const campanhaForno: Campanha = {
  id: "camp_teste",
  restaurant_id: "rest_forno_da_vila",
  status: "ativa",
  dias: [2, 3], // terça e quarta
  hora_inicio: 18,
  hora_fim: 20,
  desconto_reais: 15,
  desconto_maximo: 20,
  validade_dias: 21,
  limite_diario: 10,
  teto_diario_usos: 10,
  aprovada_em: "2026-12-11T12:00:00-03:00",
};

export const financeiroForno = { ticket_medio: 68, custo_medio: 30, margem_minima: 0.3 };

// Ocupação simplificada: terça e quarta à noite vazias, sexta e sábado cheias, resto normal.
export const ocupacaoForno: Ocupacao[] = [];
for (let dia = 0; dia < 7; dia++) {
  for (let hora = 11; hora <= 23; hora++) {
    let v = 0.5;
    if ((dia === 2 || dia === 3) && hora >= 18 && hora <= 21) v = 0.25;
    if ((dia === 5 || dia === 6) && hora >= 18) v = 0.9;
    ocupacaoForno.push({ dia_semana: dia, hora, ocupacao_media: v });
  }
}
