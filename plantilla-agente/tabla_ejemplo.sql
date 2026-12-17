-- Pega esto en Supabase > SQL Editor > Run. Crea una tabla de práctica con 5 filas inventadas.
-- Si ya tienes tus propias tablas, NO necesitas esto: sirve para probar la plantilla.
create table if not exists public.registros (
  id bigint generated always as identity primary key,
  titulo text not null,
  detalle text,
  creado timestamptz not null default now()
);

alter table public.registros enable row level security;

-- Solo para la práctica: cualquiera con la llave pública puede LEER y CREAR.
-- (En un proyecto real, restringe por usuario con auth.uid().)
create policy "lectura publica de practica" on public.registros for select using (true);
create policy "insercion publica de practica" on public.registros for insert with check (true);

insert into public.registros (titulo, detalle) values
  ('Inspección tramo km 3', 'Grietas longitudinales, nivel medio'),
  ('Inspección tramo km 7', 'Baches, nivel alto'),
  ('Calibración báscula A', 'Desviación 0,02 g, dentro de límites'),
  ('Rutina de pecho', 'Banca con barra 4x8, progreso estable'),
  ('Rutina de pierna', 'Sentadilla 5x5, sin progreso hace 3 semanas');
