grant usage on schema public to authenticated;

grant select, insert, update on table public.usuarios to authenticated;
grant select, insert, update, delete on table public.consultas to authenticated;
grant select on table public.distribuidores to authenticated;
grant select on table public.monturas to authenticated;
grant select, insert, update on table public.recomendaciones to authenticated;
