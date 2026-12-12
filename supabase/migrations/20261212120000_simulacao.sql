-- Etapa 6: simulador de 4 semanas e painel teste x controle.

-- Marca o que foi criado pelo simulador, para apagar e refazer sem mexer nos dados reais.
alter table campaigns add column simulado boolean not null default false;
alter table delivery_orders add column simulado boolean not null default false;
-- Pedido do seed que o simulador tirou da conta (efeito do convite no delivery).
-- Não apaga a linha: refazer a simulação só desmarca.
alter table delivery_orders add column removido_simulacao boolean not null default false;

-- Quem passaria nas regras do convite (6.2), nos dois grupos.
-- Teste: recebeu o convite. Controle: teria recebido, mas não recebe (6.6).
-- É a base justa para comparar os grupos no painel (seção 10).
create table elegiveis (
  id text primary key default gen_random_uuid()::text,
  customer_id text not null references customers (id) on delete cascade,
  campaign_id text not null references campaigns (id) on delete cascade,
  restaurant_id text not null references restaurants (id) on delete cascade,
  grupo text not null check (grupo in ('teste', 'controle')),
  criado_em timestamptz not null default now(),
  simulado boolean not null default false,
  unique (customer_id, campaign_id)
);
create index elegiveis_restaurante on elegiveis (restaurant_id, criado_em desc);
alter table elegiveis enable row level security;

create or replace function public.limpar_dados()
returns void
language sql
security definer
set search_path = public
as $$
  truncate table
    elegiveis, redemptions, consents, checkins, invites, campaigns, ai_logs,
    delivery_orders, occupancy, tables, customers, restaurants;
$$;
revoke all on function public.limpar_dados() from public, anon, authenticated;
grant execute on function public.limpar_dados() to service_role;
