alter table public.usuarios
  add column if not exists rol text not null default 'cliente',
  add column if not exists tarjeta_profesional text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'usuarios_rol_check'
      and conrelid = 'public.usuarios'::regclass
  ) then
    alter table public.usuarios
      add constraint usuarios_rol_check
      check (rol in ('cliente', 'optometra', 'distribuidor'));
  end if;
end;
$$;

create or replace function public.prevent_self_role_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and auth.uid() = new.id then
    if tg_op = 'INSERT' and new.rol is distinct from 'cliente' then
      raise exception 'No puedes asignarte un rol privilegiado';
    end if;

    if tg_op = 'UPDATE' and new.rol is distinct from old.rol then
      raise exception 'No puedes cambiar tu propio rol';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists prevent_self_role_change on public.usuarios;
create trigger prevent_self_role_change
before insert or update of rol on public.usuarios
for each row execute function public.prevent_self_role_change();

create table if not exists public.distribuidores (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios (id) on delete restrict,
  nombre_comercial text not null,
  logo_url text,
  ciudad text,
  contacto_url text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.monturas (
  id uuid primary key default gen_random_uuid(),
  distribuidor_id uuid not null references public.distribuidores (id) on delete restrict,
  referencia text not null,
  nombre text not null,
  linea text not null check (linea in ('masculina', 'femenina', 'neutra')),
  tipo_gafa text not null check (tipo_gafa in ('oftalmica', 'sol', 'descanso')),
  estilo text not null,
  material text not null,
  color text not null,
  forma_montura text not null,
  apto_formula_alta boolean not null default false,
  precio numeric not null check (precio >= 0),
  disponible boolean not null default true,
  imagen_url text,
  imagen_referencia_url text,
  created_at timestamptz not null default now()
);

alter table public.consultas
  add column if not exists optometra_id uuid references public.usuarios (id) on delete set null,
  add column if not exists tipo_gafa text,
  add column if not exists filtro_linea text,
  add column if not exists analisis_facial jsonb not null default '{}'::jsonb;

do $$
begin
  if exists (
    select 1 from public.consultas
    where selected_frame_id is not null
      and btrim(selected_frame_id) <> ''
      and btrim(selected_frame_id) !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  ) then
    raise exception 'No se pueden convertir consultas.selected_frame_id a UUID: hay valores no UUID';
  end if;
end;
$$;

alter table public.consultas
  alter column selected_frame_id type uuid
  using nullif(btrim(selected_frame_id), '')::uuid;

do $$
begin
  if exists (
    select 1 from public.recomendaciones
    where frame_id is not null
      and btrim(frame_id) <> ''
      and btrim(frame_id) !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  ) then
    raise exception 'No se pueden convertir recomendaciones.frame_id a UUID: hay valores no UUID';
  end if;
end;
$$;

alter table public.recomendaciones
  alter column frame_id type uuid
  using nullif(btrim(frame_id), '')::uuid,
  add column if not exists imagen_probador_url text,
  add column if not exists prompt_edicion text,
  add column if not exists estado_generacion text not null default 'pendiente';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'consultas_tipo_gafa_check'
      and conrelid = 'public.consultas'::regclass
  ) then
    alter table public.consultas
      add constraint consultas_tipo_gafa_check
      check (tipo_gafa is null or tipo_gafa in ('oftalmica', 'sol', 'descanso'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'consultas_filtro_linea_check'
      and conrelid = 'public.consultas'::regclass
  ) then
    alter table public.consultas
      add constraint consultas_filtro_linea_check
      check (filtro_linea is null or filtro_linea in ('masculina', 'femenina', 'neutra'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'recomendaciones_estado_generacion_check'
      and conrelid = 'public.recomendaciones'::regclass
  ) then
    alter table public.recomendaciones
      add constraint recomendaciones_estado_generacion_check
      check (estado_generacion in ('pendiente', 'completado', 'error'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'consultas_selected_frame_id_fkey'
      and conrelid = 'public.consultas'::regclass
  ) then
    alter table public.consultas
      add constraint consultas_selected_frame_id_fkey
      foreign key (selected_frame_id) references public.monturas (id) on delete set null;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'recomendaciones_frame_id_fkey'
      and conrelid = 'public.recomendaciones'::regclass
  ) then
    alter table public.recomendaciones
      add constraint recomendaciones_frame_id_fkey
      foreign key (frame_id) references public.monturas (id) on delete restrict;
  end if;
end;
$$;

create index if not exists distribuidores_usuario_id_idx
  on public.distribuidores (usuario_id);

create index if not exists monturas_distribuidor_id_idx
  on public.monturas (distribuidor_id);

create index if not exists monturas_disponibles_idx
  on public.monturas (disponible, tipo_gafa, linea);

create index if not exists consultas_optometra_id_idx
  on public.consultas (optometra_id);

alter table public.distribuidores enable row level security;
alter table public.monturas enable row level security;

create policy "Usuarios ven distribuidores activos o propios"
on public.distribuidores
for select
to authenticated
using (activo or usuario_id = (select auth.uid()));

create policy "Distribuidores crean su perfil"
on public.distribuidores
for insert
to authenticated
with check (
  usuario_id = (select auth.uid())
  and exists (
    select 1 from public.usuarios u
    where u.id = (select auth.uid()) and u.rol = 'distribuidor'
  )
);

create policy "Distribuidores actualizan su perfil"
on public.distribuidores
for update
to authenticated
using (
  usuario_id = (select auth.uid())
  and exists (
    select 1 from public.usuarios u
    where u.id = (select auth.uid()) and u.rol = 'distribuidor'
  )
)
with check (
  usuario_id = (select auth.uid())
  and exists (
    select 1 from public.usuarios u
    where u.id = (select auth.uid()) and u.rol = 'distribuidor'
  )
);

create policy "Distribuidores eliminan su perfil"
on public.distribuidores
for delete
to authenticated
using (
  usuario_id = (select auth.uid())
  and exists (
    select 1 from public.usuarios u
    where u.id = (select auth.uid()) and u.rol = 'distribuidor'
  )
);

create policy "Usuarios ven monturas disponibles y distribuidores ven las propias"
on public.monturas
for select
to authenticated
using (
  (
    disponible
    and exists (
      select 1 from public.distribuidores d
      where d.id = distribuidor_id and d.activo
    )
  )
  or exists (
    select 1 from public.distribuidores d
    where d.id = distribuidor_id and d.usuario_id = (select auth.uid())
  )
);

create policy "Distribuidores agregan sus monturas"
on public.monturas
for insert
to authenticated
with check (
  exists (
    select 1 from public.distribuidores d
    join public.usuarios u on u.id = d.usuario_id
    where d.id = distribuidor_id
      and d.usuario_id = (select auth.uid())
      and u.rol = 'distribuidor'
  )
);

create policy "Distribuidores actualizan sus monturas"
on public.monturas
for update
to authenticated
using (
  exists (
    select 1 from public.distribuidores d
    join public.usuarios u on u.id = d.usuario_id
    where d.id = distribuidor_id
      and d.usuario_id = (select auth.uid())
      and u.rol = 'distribuidor'
  )
)
with check (
  exists (
    select 1 from public.distribuidores d
    join public.usuarios u on u.id = d.usuario_id
    where d.id = distribuidor_id
      and d.usuario_id = (select auth.uid())
      and u.rol = 'distribuidor'
  )
);

create policy "Distribuidores eliminan sus monturas"
on public.monturas
for delete
to authenticated
using (
  exists (
    select 1 from public.distribuidores d
    join public.usuarios u on u.id = d.usuario_id
    where d.id = distribuidor_id
      and d.usuario_id = (select auth.uid())
      and u.rol = 'distribuidor'
  )
);

create policy "Optometras ven consultas asignadas"
on public.consultas
for select
to authenticated
using (
  optometra_id = (select auth.uid())
  and exists (
    select 1 from public.usuarios u
    where u.id = (select auth.uid()) and u.rol = 'optometra'
  )
);

create policy "Optometras actualizan consultas asignadas"
on public.consultas
for update
to authenticated
using (
  optometra_id = (select auth.uid())
  and exists (
    select 1 from public.usuarios u
    where u.id = (select auth.uid()) and u.rol = 'optometra'
  )
)
with check (
  optometra_id = (select auth.uid())
  and exists (
    select 1 from public.usuarios u
    where u.id = (select auth.uid()) and u.rol = 'optometra'
  )
);

create or replace function public.prevent_assigned_optometra_reassignment()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null
    and auth.uid() = old.optometra_id
    and (
      new.usuario_id is distinct from old.usuario_id
      or new.optometra_id is distinct from old.optometra_id
    )
  then
    raise exception 'Un optometra asignado no puede cambiar la propiedad ni la asignacion de la consulta';
  end if;

  return new;
end;
$$;

drop trigger if exists prevent_assigned_optometra_reassignment on public.consultas;
create trigger prevent_assigned_optometra_reassignment
before update of usuario_id, optometra_id on public.consultas
for each row execute function public.prevent_assigned_optometra_reassignment();

create policy "Optometras ven recomendaciones de consultas asignadas"
on public.recomendaciones
for select
to authenticated
using (
  exists (
    select 1
    from public.consultas c
    join public.usuarios u on u.id = c.optometra_id
    where c.id = consulta_id
      and c.optometra_id = (select auth.uid())
      and u.rol = 'optometra'
  )
);

drop policy if exists "Usuarios crean sus recomendaciones" on public.recomendaciones;
create policy "Usuarios crean sus recomendaciones"
on public.recomendaciones
for insert
to authenticated
with check (
  usuario_id = (select auth.uid())
  and exists (
    select 1 from public.consultas c
    where c.id = consulta_id and c.usuario_id = (select auth.uid())
  )
);

drop policy if exists "Usuarios actualizan sus recomendaciones" on public.recomendaciones;
create policy "Usuarios actualizan sus recomendaciones"
on public.recomendaciones
for update
to authenticated
using (
  usuario_id = (select auth.uid())
  and exists (
    select 1 from public.consultas c
    where c.id = consulta_id and c.usuario_id = (select auth.uid())
  )
)
with check (
  usuario_id = (select auth.uid())
  and exists (
    select 1 from public.consultas c
    where c.id = consulta_id and c.usuario_id = (select auth.uid())
  )
);

create policy "Optometras asignados crean recomendaciones"
on public.recomendaciones
for insert
to authenticated
with check (
  exists (
    select 1
    from public.consultas c
    join public.usuarios u on u.id = c.optometra_id
    where c.id = consulta_id
      and c.usuario_id = usuario_id
      and c.optometra_id = (select auth.uid())
      and u.rol = 'optometra'
  )
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'consultation-photos',
  'consultation-photos',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "Usuarios leen fotos propias y optometras asignados"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'consultation-photos'
  and (
    (storage.foldername(name))[1] = (select auth.uid()::text)
    or exists (
      select 1
      from public.consultas c
      join public.usuarios u on u.id = c.optometra_id
      where c.id::text = (storage.foldername(name))[2]
        and c.usuario_id::text = (storage.foldername(name))[1]
        and c.foto_url = name
        and c.optometra_id = (select auth.uid())
        and u.rol = 'optometra'
    )
  )
);

create policy "Usuarios suben fotos a su carpeta privada"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'consultation-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "Usuarios actualizan fotos de su carpeta privada"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'consultation-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'consultation-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "Usuarios eliminan fotos de su carpeta privada"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'consultation-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);
