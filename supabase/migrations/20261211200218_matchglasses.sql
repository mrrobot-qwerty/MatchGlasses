create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  nombre text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.consultas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  estado jsonb not null default '{}'::jsonb,
  paso_actual text,
  foto_url text,
  formula jsonb not null default '{}'::jsonb,
  selected_frame_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recomendaciones (
  id uuid primary key default gen_random_uuid(),
  consulta_id uuid not null references public.consultas (id) on delete cascade,
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  frame_id text not null,
  ranking integer,
  aesthetic_score numeric,
  functional_score numeric,
  favorita boolean not null default false,
  datos jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists consultas_usuario_id_idx
  on public.consultas (usuario_id);

create index if not exists recomendaciones_consulta_id_idx
  on public.recomendaciones (consulta_id);

create index if not exists recomendaciones_usuario_id_idx
  on public.recomendaciones (usuario_id);

create trigger usuarios_updated_at
before update on public.usuarios
for each row execute function public.handle_updated_at();

create trigger consultas_updated_at
before update on public.consultas
for each row execute function public.handle_updated_at();

create or replace function public.handle_nuevo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.usuarios (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_nuevo_usuario();

alter table public.usuarios enable row level security;
alter table public.consultas enable row level security;
alter table public.recomendaciones enable row level security;

create policy "Usuarios ven su propio perfil"
on public.usuarios
for select
to authenticated
using ((select auth.uid()) = id);

create policy "Usuarios crean su propio perfil"
on public.usuarios
for insert
to authenticated
with check ((select auth.uid()) = id);

create policy "Usuarios actualizan su propio perfil"
on public.usuarios
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Usuarios ven sus consultas"
on public.consultas
for select
to authenticated
using ((select auth.uid()) = usuario_id);

create policy "Usuarios crean sus consultas"
on public.consultas
for insert
to authenticated
with check ((select auth.uid()) = usuario_id);

create policy "Usuarios actualizan sus consultas"
on public.consultas
for update
to authenticated
using ((select auth.uid()) = usuario_id)
with check ((select auth.uid()) = usuario_id);

create policy "Usuarios eliminan sus consultas"
on public.consultas
for delete
to authenticated
using ((select auth.uid()) = usuario_id);

create policy "Usuarios ven sus recomendaciones"
on public.recomendaciones
for select
to authenticated
using ((select auth.uid()) = usuario_id);

create policy "Usuarios crean sus recomendaciones"
on public.recomendaciones
for insert
to authenticated
with check ((select auth.uid()) = usuario_id);

create policy "Usuarios actualizan sus recomendaciones"
on public.recomendaciones
for update
to authenticated
using ((select auth.uid()) = usuario_id)
with check ((select auth.uid()) = usuario_id);

create policy "Usuarios eliminan sus recomendaciones"
on public.recomendaciones
for delete
to authenticated
using ((select auth.uid()) = usuario_id);
