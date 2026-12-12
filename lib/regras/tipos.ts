// Tipos usados pelas regras. Espelham as tabelas do banco (supabase/migrations).

// 0 = domingo ... 6 = sábado.
export type DiaSemana = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type Ocupacao = { dia_semana: number; hora: number; ocupacao_media: number };

export type Campanha = {
  id: string;
  restaurant_id: string;
  status: "rascunho" | "ativa" | "pausada";
  dias: number[];
  hora_inicio: number; // inclusive
  hora_fim: number; // exclusive: 18 a 20 vale das 18:00 às 19:59
  desconto_reais: number;
  desconto_maximo: number;
  validade_dias: number;
  limite_diario: number;
  teto_diario_usos: number;
  aprovada_em: string | null;
};

export type PedidoDelivery = {
  criado_em: string;
  subtotal: number;
  taxa_entrega: number;
  taxa_servico: number;
  cupom: number;
};

// Resultado de uma verificação: sempre diz o motivo, para mostrar na tela.
export type Verificacao = { regra: string; ok: boolean; detalhe: string };
