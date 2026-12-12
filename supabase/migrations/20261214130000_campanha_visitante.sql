-- Campanha aprovada por um testador vale só para ele (Etapa 13). Nula: campanha da casa,
-- vista por todo mundo (a do seed). Com valor: o id do visitante (cookie "visitante").
alter table campaigns add column visitante text;
create index campanhas_visitante on campaigns (restaurant_id, visitante, status);

-- Quem escreveu o texto do convite (7.3): {"ia": true, "versao": "convite.v3", "problemas": [...]}.
-- Os bastidores mostram isso, e o cache reaproveita o texto da IA por cliente e campanha.
alter table invites add column texto_origem jsonb;
