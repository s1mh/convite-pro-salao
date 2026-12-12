// Dados fixos usados nos testes das regras. Mesmos números do seed da Cantina Nonna Rosa.
import type { Campanha, Financeiro, ItemCardapio, Ocupacao } from "./tipos";

// 11/12/2026 é sexta. 15/12 é terça e 16/12 é quarta.
export const em = (iso: string) => new Date(iso);

export const ID_NONNA = "rest_nonna_rosa";

const item = (id: string, nome: string, categoria: ItemCardapio["categoria"], delivery: number | null, salao: number | null, custo: number): ItemCardapio => ({
  id, nome, categoria, preco_delivery: delivery, preco_salao: salao, custo,
});

export const cardapioNonna: ItemCardapio[] = [
  item("item_nonna_01", "Lasanha à bolonhesa", "prato", 64.9, 59.9, 18),
  item("item_nonna_02", "Fettuccine ao funghi", "prato", 62.9, 57.9, 17),
  item("item_nonna_03", "Nhoque ao sugo", "prato", 54.9, 49.9, 12),
  item("item_nonna_07", "Pizza de burrata e presunto cru", "prato", null, 89.9, 28),
  item("item_nonna_08", "Bruschetta de tomate", "entrada", 29.9, 26.9, 6),
  item("item_nonna_09", "Burrata com tomates", "entrada", 49.9, 44.9, 16),
  item("item_nonna_11", "Vinho tinto da casa (taça)", "bebida", null, 26.9, 8),
  item("item_nonna_13", "Tiramisù", "sobremesa", 24.9, 21.9, 6),
  item("item_nonna_15", "Cannoli siciliano", "sobremesa", 19.9, 17.9, 4),
];

export const financeiroNonna: Financeiro = { ticket_mesa: 180, custo_mesa: 70, margem_minima: 0.3 };

export const campanhaNonna: Campanha = {
  id: "camp_nonna_rosa",
  restaurant_id: ID_NONNA,
  status: "ativa",
  dias: [2, 3], // terça e quarta
  hora_inicio: 19,
  hora_fim: 22,
  item_2por1: "item_nonna_01",
  dois_por_um_so_no_horario: true,
  bonus_tipo: "cortesia",
  bonus_item: "item_nonna_13",
  selos_cartela: 5,
  premio_item: "item_nonna_07",
  limite_diario: 12,
  teto_diario: 15,
  aprovada_em: "2026-10-01T10:00:00-03:00",
};

// Ocupação simplificada: terça e quarta à noite vazias, sexta e sábado cheias, resto normal.
export const ocupacaoNonna: Ocupacao[] = [];
for (let dia = 0; dia < 7; dia++) {
  for (let hora = 11; hora <= 23; hora++) {
    let v = 0.5;
    if ((dia === 2 || dia === 3) && hora >= 18 && hora <= 21) v = 0.25;
    if ((dia === 5 || dia === 6) && hora >= 18) v = 0.9;
    ocupacaoNonna.push({ dia_semana: dia, hora, ocupacao_media: v });
  }
}
