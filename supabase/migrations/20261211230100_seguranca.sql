-- Proteção: RLS ligado em todas as tabelas e nenhuma regra de acesso.
-- Não há login no protótipo: todo acesso passa pelo servidor do Next com a
-- chave secreta (service role), que ignora o RLS. Com isso, a chave pública
-- não lê nem escreve nada direto do navegador.

alter table restaurants enable row level security;
alter table tables enable row level security;
alter table occupancy enable row level security;
alter table customers enable row level security;
alter table delivery_orders enable row level security;
alter table campaigns enable row level security;
alter table invites enable row level security;
alter table checkins enable row level security;
alter table redemptions enable row level security;
alter table consents enable row level security;
alter table ai_logs enable row level security;

-- Apaga todos os dados (usado pelo seed e pelo botão "Resetar dados" do modo demo).
-- Só o servidor (service role) pode chamar.
create or replace function public.limpar_dados()
returns void
language sql
security definer
set search_path = public
as $$
  truncate table
    redemptions, consents, checkins, invites, campaigns, ai_logs,
    delivery_orders, occupancy, tables, customers, restaurants;
$$;

revoke all on function public.limpar_dados() from public, anon, authenticated;
grant execute on function public.limpar_dados() to service_role;
