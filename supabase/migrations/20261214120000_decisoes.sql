-- Etapa 12: guarda o que as regras decidiram, para o painel "Bastidores" mostrar
-- o motivo mesmo depois que a página recarrega (ex.: por que a Bia não recebeu o convite).
alter table delivery_orders add column decisao_convite jsonb;
alter table checkins add column decisao jsonb;
