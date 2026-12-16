-- ChocoEMU · abrir y cerrar cada parte por separado
-- 1) Confirmación de miembros   2) Formulario de invitados externos   3) Votación (con apertura y cierre)
-- Se puede correr más de una vez.

alter table public.choco_config add column if not exists rsvp_abierta      boolean not null default true;
alter table public.choco_config add column if not exists invitados_abierto boolean not null default true;
alter table public.choco_config add column if not exists votacion_abierta  boolean not null default true;
alter table public.choco_config add column if not exists votacion_inicio   timestamptz;

-- Confirmación de miembros: interruptor + se cierra sola al empezar el evento
create or replace function public.choco_rsvp_abierto()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select c.rsvp_abierta and now() < c.evento_inicio from public.choco_config c where c.id = 1), false);
$$;

-- Invitados externos: su propio interruptor
create or replace function public.choco_invitados_abierto()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select c.invitados_abierto and now() < c.evento_inicio from public.choco_config c where c.id = 1), false);
$$;
revoke all on function public.choco_invitados_abierto() from public;
grant execute on function public.choco_invitados_abierto() to anon, authenticated;

drop policy if exists "invitado confirma" on public.choco_invitados;
create policy "invitado confirma" on public.choco_invitados for insert to anon, authenticated
  with check (public.choco_invitados_abierto() and public.choco_invitados_cupo());

-- Votación: interruptor + fecha de apertura (opcional) + fecha de cierre
create or replace function public.choco_votacion_abierta()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select c.votacion_abierta
                          and (c.votacion_inicio is null or now() >= c.votacion_inicio)
                          and now() < c.votacion_cierre
                   from public.choco_config c where c.id = 1), false);
$$;
