// Tipos usados pelas regras. Espelham as tabelas do banco (supabase/migrations).

// 0 = domingo ... 6 = sábado.
export type DiaSemana = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type Ocupacao = { dia_semana: number; hora: number; ocupacao_media: number };

export type CategoriaItem = "prato" | "entrada" | "bebida" | "sobremesa";

export type ItemCardapio = {
  id: string;
  nome: string;
  categoria: CategoriaItem;
  preco_delivery: number | null; // nulo: só no salão
  preco_salao: number | null; // nulo: só no delivery
  custo: number;
};

// Números do salão usados na trava de margem (6.3), para uma mesa de 2 pessoas.
export type Financeiro = {
  ticket_mesa: number;
  custo_mesa: number;
  margem_minima: number; // de 0 a 1
};

export type TipoBonus = "cortesia" | "selo_dobro";
export type TipoConvite = "primeira_visita" | "volta";
export type TipoBeneficio = "dois_por_um" | "cortesia" | "premio";

// Campanha do Comer Fora (6.3). Vale até o restaurante pausar (decisão do Samuel).
export type Campanha = {
  id: string;
  restaurant_id: string;
  status: "rascunho" | "ativa" | "pausada";
  dias: number[];
  hora_inicio: number; // inclusive
  hora_fim: number; // exclusive: 19 a 22 vale das 19:00 às 21:59
  item_2por1: string;
  dois_por_um_so_no_horario: boolean;
  bonus_tipo: TipoBonus;
  bonus_item: string | null; // só na cortesia
  selos_cartela: number;
  premio_item: string;
  limite_diario: number; // convites por dia
  teto_diario: number; // benefícios usados por dia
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
