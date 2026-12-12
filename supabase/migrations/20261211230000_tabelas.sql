-- Etapa 2: tabelas da seção 8.1 do CLAUDE.md.
-- Nomes de tabela em inglês e colunas em português, como no CLAUDE.md.
-- Ids em texto: o seed usa ids legíveis ("rest_forno_da_vila", "cli_lucas"),
-- o que o fluxo cria ganha um uuid.

create table restaurants (
  id text primary key default gen_random_uuid()::text,
  nome text not null,
  categoria text not null,
  endereco text not null,
  latitude double precision not null,
  longitude double precision not null,
  tem_salao boolean not null default true,
  lugares int not null default 0 check (lugares >= 0),
  ticket_medio numeric(10, 2) not null check (ticket_medio > 0),
  custo_medio numeric(10, 2) not null check (custo_medio >= 0),
  margem_minima numeric(4, 3) not null check (margem_minima between 0 and 1),
  taxa_entrega numeric(10, 2) not null default 0 check (taxa_entrega >= 0),
  cardapio jsonb not null default '[]'
);

create table tables (
  id text primary key default gen_random_uuid()::text,
  restaurant_id text not null references restaurants (id) on delete cascade,
  numero int not null,
  unique (restaurant_id, numero)
);

-- dia_semana: 0 = domingo ... 6 = sábado (igual ao Date.getDay do JavaScript).
create table occupancy (
  restaurant_id text not null references restaurants (id) on delete cascade,
  dia_semana smallint not null check (dia_semana between 0 and 6),
  hora smallint not null check (hora between 0 and 23),
  ocupacao_media numeric(4, 3) not null check (ocupacao_media between 0 and 1),
  semanas smallint not null default 4,
  primary key (restaurant_id, dia_semana, hora)
);

create table customers (
  id text primary key default gen_random_uuid()::text,
  primeiro_nome text not null,
  latitude double precision not null,
  longitude double precision not null,
  grupo text not null check (grupo in ('teste', 'controle')),
  device_id text not null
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
  itens jsonb not null default '[]'
);
create index delivery_orders_cliente_restaurante on delivery_orders (customer_id, restaurant_id, criado_em desc);
create index delivery_orders_restaurante on delivery_orders (restaurant_id, criado_em desc);

-- dias: lista de dia_semana (0 a 6). desconto_maximo e teto_diario_usos vêm das seções 6.3 e 6.5.
create table campaigns (
  id text primary key default gen_random_uuid()::text,
  restaurant_id text not null references restaurants (id) on delete cascade,
  status text not null default 'rascunho' check (status in ('rascunho', 'ativa', 'pausada')),
  dias smallint[] not null,
  hora_inicio smallint not null check (hora_inicio between 0 and 23),
  hora_fim smallint not null check (hora_fim between 1 and 24 and hora_fim > hora_inicio),
  desconto_reais numeric(10, 2) not null check (desconto_reais > 0),
  desconto_maximo numeric(10, 2) not null check (desconto_maximo > 0),
  validade_dias int not null check (validade_dias > 0),
  limite_diario int not null check (limite_diario > 0),
  teto_diario_usos int not null check (teto_diario_usos > 0),
  explicacao_ia text,
  materiais jsonb,
  criado_em timestamptz not null default now(),
  aprovada_em timestamptz,
  check (desconto_reais <= desconto_maximo)
);
create index campaigns_restaurante on campaigns (restaurant_id, status);

create table invites (
  id text primary key default gen_random_uuid()::text,
  campaign_id text not null references campaigns (id) on delete cascade,
  customer_id text not null references customers (id) on delete cascade,
  delivery_order_id text references delivery_orders (id) on delete set null,
  origem text not null check (origem in ('pos_pedido', 'qr_mesa')),
  titulo text not null,
  texto text not null,
  mostrado_em timestamptz not null default now(),
  aceito_em timestamptz,
  expira_em timestamptz not null,
  status text not null default 'mostrado' check (status in ('mostrado', 'aceito', 'usado', 'expirado', 'recusado')),
  simulado boolean not null default false
);
create index invites_cliente on invites (customer_id, mostrado_em desc);
create index invites_campanha on invites (campaign_id, mostrado_em desc);

create table checkins (
  id text primary key default gen_random_uuid()::text,
  customer_id text not null references customers (id) on delete cascade,
  restaurant_id text not null references restaurants (id) on delete cascade,
  table_id text references tables (id) on delete set null,
  invite_id text references invites (id) on delete set null,
  criado_em timestamptz not null default now(),
  em_horario_ocioso boolean not null,
  device_id text not null,
  suspeito boolean not null default false,
  simulado boolean not null default false
);
create index checkins_restaurante on checkins (restaurant_id, criado_em desc);
create index checkins_dispositivo on checkins (device_id, criado_em desc);
create index checkins_cliente on checkins (customer_id, criado_em desc);

-- Um uso por cliente por campanha (6.5) também é garantido pelo banco.
create table redemptions (
  id text primary key default gen_random_uuid()::text,
  invite_id text not null unique references invites (id) on delete cascade,
  checkin_id text not null references checkins (id) on delete cascade,
  campaign_id text not null references campaigns (id) on delete cascade,
  customer_id text not null references customers (id) on delete cascade,
  desconto_reais numeric(10, 2) not null check (desconto_reais > 0),
  ticket_reais numeric(10, 2) not null check (ticket_reais >= 0),
  criado_em timestamptz not null default now(),
  simulado boolean not null default false,
  unique (campaign_id, customer_id)
);

create table consents (
  id text primary key default gen_random_uuid()::text,
  customer_id text not null references customers (id) on delete cascade,
  versao_texto text not null,
  registro_visita boolean not null,
  marketing boolean not null default false,
  aceito_em timestamptz not null default now()
);
create index consents_cliente on consents (customer_id, aceito_em desc);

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
create index ai_logs_tipo on ai_logs (tipo, criado_em desc);
