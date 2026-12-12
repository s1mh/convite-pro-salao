-- Fase 2 (v2): o Convite pro Salão vira o canal do Comer Fora dentro do delivery.
-- Apaga as tabelas da v1 (dados todos fictícios, recriados pelo seed) e cria o
-- esquema novo da seção 8.1 do CLAUDE.md. As migrations da v1 ficam no histórico.
-- Mantém `limites` e `consumir_limite`, que não mudaram.

drop function if exists public.limpar_dados();
drop table if exists elegiveis, redemptions, consents, checkins, invites, campaigns,
  delivery_orders, occupancy, tables, customers, restaurants, ai_logs cascade;

-- Restaurantes ------------------------------------------------------------
create table restaurants (
  id text primary key,
  nome text not null,
  categoria text not null,
  endereco text not null,
  latitude double precision not null,
  longitude double precision not null,
  tem_salao boolean not null default true,
  participa_comer_fora boolean not null default false,
  usa_palavra_do_dia boolean not null default false,
  lugares int not null default 0 check (lugares >= 0),
  -- Mesa de 2 pessoas no salão (trava de margem, 6.3).
  ticket_mesa numeric(10, 2) check (ticket_mesa > 0),
  custo_mesa numeric(10, 2) check (custo_mesa >= 0),
  margem_minima numeric(4, 3) not null check (margem_minima between 0 and 1),
  -- Delivery.
  taxa_entrega numeric(10, 2) not null default 0 check (taxa_entrega >= 0),
  tempo_entrega text not null default '40-50 min',
  nota numeric(2, 1) not null default 4.5 check (nota between 0 and 5),
  avaliacoes int not null default 0,
  faixa_preco text not null default '$$',
  abre smallint not null default 11 check (abre between 0 and 23),
  fecha smallint not null default 23 check (fecha between 1 and 24),
  -- Check-in pelo botão do app: distância máxima pelo GPS (6.5).
  raio_gps_m int not null default 300 check (raio_gps_m > 0),
  -- Visual fictício: foto de banco de imagens livre e logo desenhado (sigla e cor).
  foto_capa text,
  logo_sigla text not null,
  logo_cor text not null default '#1f3d2b',
  check (not participa_comer_fora or tem_salao),
  check (not tem_salao or (ticket_mesa is not null and custo_mesa is not null))
);

create table menu_items (
  id text primary key,
  restaurant_id text not null references restaurants (id) on delete cascade,
  nome text not null,
  descricao text not null default '',
  categoria text not null check (categoria in ('prato', 'entrada', 'bebida', 'sobremesa')),
  -- Nulo quando o item é só do salão (ex.: vinho em taça).
  preco_delivery numeric(10, 2) check (preco_delivery > 0),
  preco_salao numeric(10, 2) check (preco_salao > 0),
  custo numeric(10, 2) not null check (custo >= 0),
  foto text,
  ordem int not null default 0,
  check (preco_delivery is not null or preco_salao is not null)
);
create index menu_items_restaurante on menu_items (restaurant_id, ordem);

create table tables (
  id text primary key,
  restaurant_id text not null references restaurants (id) on delete cascade,
  numero int not null,
  unique (restaurant_id, numero)
);

create table occupancy (
  restaurant_id text not null references restaurants (id) on delete cascade,
  dia_semana smallint not null check (dia_semana between 0 and 6),
  hora smallint not null check (hora between 0 and 23),
  ocupacao_media numeric(4, 3) not null check (ocupacao_media between 0 and 1),
  semanas smallint not null default 4,
  primary key (restaurant_id, dia_semana, hora)
);

-- Clientes e delivery -----------------------------------------------------
create table customers (
  id text primary key,
  primeiro_nome text not null,
  endereco text not null default '',
  latitude double precision not null,
  longitude double precision not null,
  grupo text not null check (grupo in ('teste', 'controle')),
  device_id text not null,
  -- Cliente de um cenário da demo (seção 9): lucas, carla, rafael, bia.
  cenario text
);

create table delivery_orders (
  id text primary key default gen_random_uuid()::text,
  customer_id text not null references customers (id) on delete cascade,
  restaurant_id text not null references restaurants (id) on delete cascade,
  criado_em timestamptz not null default now(),
  status text not null default 'entregue' check (status in ('confirmado', 'entregue', 'cancelado')),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  taxa_entrega numeric(10, 2) not null default 0,
  taxa_servico numeric(10, 2) not null default 0,
  cupom numeric(10, 2) not null default 0,
  -- [{ menu_item_id, nome, preco, quantidade }]
  itens jsonb not null default '[]',
  simulado boolean not null default false,
  removido_simulacao boolean not null default false
);
create index pedidos_cliente_restaurante on delivery_orders (customer_id, restaurant_id, criado_em desc);
create index pedidos_restaurante on delivery_orders (restaurant_id, criado_em desc);

-- Campanha do Comer Fora (6.3) ---------------------------------------------
create table campaigns (
  id text primary key default gen_random_uuid()::text,
  restaurant_id text not null references restaurants (id) on delete cascade,
  status text not null default 'rascunho' check (status in ('rascunho', 'ativa', 'pausada')),
  -- Horários do convite: só horas ociosas (6.1), conferido pelo código.
  dias smallint[] not null,
  hora_inicio smallint not null check (hora_inicio between 0 and 23),
  hora_fim smallint not null check (hora_fim between 1 and 24 and hora_fim > hora_inicio),
  -- 2 por 1 da primeira visita.
  item_2por1 text not null references menu_items (id),
  dois_por_um_so_no_horario boolean not null default true,
  -- Bônus do horário tranquilo: cortesia de um item ou selo em dobro.
  bonus_tipo text not null check (bonus_tipo in ('cortesia', 'selo_dobro')),
  bonus_item text references menu_items (id),
  -- Cartela de selos.
  selos_cartela smallint not null default 5 check (selos_cartela between 3 and 10),
  premio_item text not null references menu_items (id),
  limite_diario int not null check (limite_diario > 0),
  teto_diario int not null check (teto_diario > 0),
  explicacao_ia text,
  materiais jsonb,
  criado_em timestamptz not null default now(),
  aprovada_em timestamptz,
  simulado boolean not null default false,
  check ((bonus_tipo = 'cortesia') = (bonus_item is not null))
);
create index campanhas_restaurante on campaigns (restaurant_id, status);

-- Convite depois do pedido (6.2) -------------------------------------------
create table invites (
  id text primary key default gen_random_uuid()::text,
  campaign_id text not null references campaigns (id) on delete cascade,
  customer_id text not null references customers (id) on delete cascade,
  delivery_order_id text references delivery_orders (id) on delete set null,
  tipo text not null check (tipo in ('primeira_visita', 'volta')),
  origem text not null check (origem in ('pos_pedido', 'qr_mesa')),
  titulo text not null,
  texto text not null,
  mostrado_em timestamptz not null default now(),
  salvo_em timestamptz,
  expira_em timestamptz not null,
  status text not null default 'mostrado' check (status in ('mostrado', 'salvo', 'usado', 'expirado')),
  simulado boolean not null default false
);
create index convites_cliente on invites (customer_id, mostrado_em desc);
create index convites_campanha on invites (campaign_id, mostrado_em desc);

-- Check-in, selos e uso dos benefícios (6.5) -------------------------------
create table checkins (
  id text primary key default gen_random_uuid()::text,
  customer_id text not null references customers (id) on delete cascade,
  restaurant_id text not null references restaurants (id) on delete cascade,
  campaign_id text references campaigns (id) on delete set null,
  invite_id text references invites (id) on delete set null,
  table_id text references tables (id) on delete set null,
  origem text not null check (origem in ('qr_mesa', 'botao_app')),
  -- Distância pelo GPS no check-in pelo botão (nula quando veio pelo QR).
  distancia_m int check (distancia_m >= 0),
  criado_em timestamptz not null default now(),
  em_horario_ocioso boolean not null,
  device_id text not null,
  suspeito boolean not null default false,
  simulado boolean not null default false
);
create index checkins_restaurante on checkins (restaurant_id, criado_em desc);
create index checkins_dispositivo on checkins (device_id, criado_em desc);
create index checkins_cliente on checkins (customer_id, criado_em desc);

-- Cartela: válida por 3 meses, uma aberta por cliente e restaurante.
create table stamp_cards (
  id text primary key default gen_random_uuid()::text,
  customer_id text not null references customers (id) on delete cascade,
  restaurant_id text not null references restaurants (id) on delete cascade,
  campaign_id text references campaigns (id) on delete set null,
  selos_necessarios smallint not null check (selos_necessarios between 3 and 10),
  premio_item text not null references menu_items (id),
  criado_em timestamptz not null default now(),
  valida_ate timestamptz not null,
  concluida_em timestamptz,
  simulado boolean not null default false
);
create unique index cartela_aberta on stamp_cards (customer_id, restaurant_id) where concluida_em is null;

create table stamps (
  id text primary key default gen_random_uuid()::text,
  stamp_card_id text not null references stamp_cards (id) on delete cascade,
  customer_id text not null references customers (id) on delete cascade,
  restaurant_id text not null references restaurants (id) on delete cascade,
  checkin_id text not null unique references checkins (id) on delete cascade,
  quantidade smallint not null default 1 check (quantidade in (1, 2)),
  criado_em timestamptz not null default now(),
  simulado boolean not null default false
);
create index selos_cartela on stamps (stamp_card_id);

-- Cada benefício mostrado ao atendente ("Mostre a tela ao atendente").
create table benefit_uses (
  id text primary key default gen_random_uuid()::text,
  customer_id text not null references customers (id) on delete cascade,
  restaurant_id text not null references restaurants (id) on delete cascade,
  campaign_id text references campaigns (id) on delete set null,
  checkin_id text not null references checkins (id) on delete cascade,
  tipo text not null check (tipo in ('dois_por_um', 'cortesia', 'premio')),
  menu_item_id text not null references menu_items (id),
  usado_em timestamptz not null default now(),
  simulado boolean not null default false,
  unique (checkin_id, tipo)
);
-- 2 por 1: uma vez por cliente por restaurante, garantido também pelo banco.
create unique index dois_por_um_uma_vez on benefit_uses (customer_id, restaurant_id) where tipo = 'dois_por_um';
create index usos_restaurante on benefit_uses (restaurant_id, usado_em desc);

-- Consentimento (6.7): versão do texto e data de aceite.
create table consents (
  id text primary key default gen_random_uuid()::text,
  customer_id text not null references customers (id) on delete cascade,
  restaurant_id text references restaurants (id) on delete cascade,
  versao_texto text not null,
  registro_visita boolean not null,
  marketing boolean not null default false,
  aceito_em timestamptz not null default now()
);

-- Quem passaria nas regras do convite (6.2), nos dois grupos. Base do painel (seção 10).
create table elegiveis (
  id text primary key default gen_random_uuid()::text,
  customer_id text not null references customers (id) on delete cascade,
  campaign_id text not null references campaigns (id) on delete cascade,
  restaurant_id text not null references restaurants (id) on delete cascade,
  grupo text not null check (grupo in ('teste', 'controle')),
  tipo text not null check (tipo in ('primeira_visita', 'volta')),
  criado_em timestamptz not null default now(),
  simulado boolean not null default false,
  unique (customer_id, campaign_id)
);
create index elegiveis_restaurante on elegiveis (restaurant_id, criado_em desc);

-- Registro de cada chamada à IA (seção 7).
create table ai_logs (
  id text primary key default gen_random_uuid()::text,
  tipo text not null check (tipo in ('diagnostico', 'materiais', 'convite', 'resumo')),
  versao_prompt text not null,
  modelo text,
  entrada jsonb not null,
  saida jsonb,
  valido boolean not null,
  usou_fallback boolean not null default false,
  erro text,
  criado_em timestamptz not null default now()
);

-- Proteção: RLS ligado e nenhuma regra de acesso. Só o servidor (service role) lê e escreve.
alter table restaurants enable row level security;
alter table menu_items enable row level security;
alter table tables enable row level security;
alter table occupancy enable row level security;
alter table customers enable row level security;
alter table delivery_orders enable row level security;
alter table campaigns enable row level security;
alter table invites enable row level security;
alter table checkins enable row level security;
alter table stamp_cards enable row level security;
alter table stamps enable row level security;
alter table benefit_uses enable row level security;
alter table consents enable row level security;
alter table elegiveis enable row level security;
alter table ai_logs enable row level security;

-- Apaga todos os dados (seed e "Resetar dados" do modo demo). Só o servidor chama.
create or replace function public.limpar_dados()
returns void
language sql
security definer
set search_path = public
as $$
  truncate table
    elegiveis, benefit_uses, stamps, stamp_cards, consents, checkins, invites, campaigns,
    ai_logs, delivery_orders, occupancy, tables, menu_items, customers, restaurants;
$$;
revoke all on function public.limpar_dados() from public, anon, authenticated;
grant execute on function public.limpar_dados() to service_role;
