-- Resumo da semana com o ajuste sugerido pela IA (seção 7.4, v4). Guardado para não
-- chamar a IA a cada visita à tela de Resultados. A chave junta a rodada da simulação, o
-- dia e a campanha de quem vê: mudou um deles, gera de novo.
create table resumos_semana (
  id text primary key default gen_random_uuid()::text,
  restaurant_id text not null references restaurants(id) on delete cascade,
  chave text not null unique,
  visitante text, -- nulo: resumo sobre a campanha da casa, visto por todos
  campanha_base jsonb not null, -- a campanha antes do ajuste
  resultado jsonb not null, -- resumo, ajuste, motivo, estimativa, versão do prompt
  aplicado_em timestamptz, -- quando o restaurante aceitou o ajuste
  criado_em timestamptz not null default now()
);
alter table resumos_semana enable row level security;

create or replace function public.limpar_dados()
returns void
language sql
security definer
set search_path = public
as $$
  truncate table
    resumos_semana, elegiveis, benefit_uses, stamps, stamp_cards, consents, checkins, invites, campaigns,
    ai_logs, delivery_orders, occupancy, tables, menu_items, customers, restaurants;
$$;
revoke all on function public.limpar_dados() from public, anon, authenticated;
grant execute on function public.limpar_dados() to service_role;
