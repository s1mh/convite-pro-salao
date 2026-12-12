-- Etapa 7: limite de chamadas (IA e botões pesados do modo demo).
-- Cada chamada soma 1 na janela de tempo da chave (visitante, IP ou global).
-- Fica no banco porque na Vercel cada pedido pode cair num servidor diferente.

create table limites (
  chave text not null,
  janela_inicio timestamptz not null,
  contagem int not null default 0,
  primary key (chave, janela_inicio)
);
alter table limites enable row level security;

-- Soma 1 e diz se ainda está dentro do limite. Atômico: duas chamadas juntas não escapam.
create or replace function public.consumir_limite(p_chave text, p_segundos int, p_max int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_janela timestamptz := to_timestamp(floor(extract(epoch from now()) / p_segundos) * p_segundos);
  v_contagem int;
begin
  insert into limites (chave, janela_inicio, contagem) values (p_chave, v_janela, 1)
  on conflict (chave, janela_inicio) do update set contagem = limites.contagem + 1
  returning contagem into v_contagem;
  -- Limpeza das janelas antigas, de vez em quando.
  if random() < 0.02 then
    delete from limites where janela_inicio < now() - interval '1 day';
  end if;
  return v_contagem <= p_max;
end;
$$;

revoke all on function public.consumir_limite(text, int, int) from public, anon, authenticated;
grant execute on function public.consumir_limite(text, int, int) to service_role;
