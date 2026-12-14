-- =====================================================================
-- 15 · ChocoEMU: invitados externos (no miembros)
--  · Formulario público /invitacion: cualquiera con el enlace confirma
--    (sin cuenta). Solo puede AGREGAR su respuesta: no ve las de nadie.
--  · Solo coordinación ve la lista y puede borrar duplicados o spam.
-- Se puede ejecutar más de una vez.
-- =====================================================================

create table if not exists public.choco_invitados (
  id bigint generated always as identity primary key,
  nombre text not null check (char_length(nombre) between 2 and 120),
  asistira boolean not null,
  acompanantes int not null default 0 check (acompanantes between 0 and 5),
  celular text check (celular is null or char_length(celular) <= 30),
  invitado_por text check (invitado_por is null or char_length(invitado_por) <= 120),
  restricciones text check (restricciones is null or char_length(restricciones) <= 200),
  created_at timestamptz not null default now()
);
alter table public.choco_invitados enable row level security;

-- Freno contra envíos masivos: como máximo 400 respuestas en total
create or replace function public.choco_invitados_cupo()
returns boolean language sql stable security definer set search_path = public as $$
  select (select count(*) from public.choco_invitados) < 400;
$$;

drop policy if exists "invitado confirma" on public.choco_invitados;
create policy "invitado confirma" on public.choco_invitados for insert to anon, authenticated
  with check (public.choco_rsvp_abierto() and public.choco_invitados_cupo());
drop policy if exists "coordinación ve invitados" on public.choco_invitados;
create policy "coordinación ve invitados" on public.choco_invitados for select to authenticated
  using (public.is_admin());
drop policy if exists "coordinación borra invitados" on public.choco_invitados;
create policy "coordinación borra invitados" on public.choco_invitados for delete to authenticated
  using (public.is_admin());

-- Limpia espacios y deja en 0 los acompañantes si no viene
create or replace function public.choco_invitados_limpia()
returns trigger language plpgsql as $$
begin
  new.nombre := regexp_replace(trim(new.nombre), '\s+', ' ', 'g');
  new.celular := nullif(trim(coalesce(new.celular, '')), '');
  new.invitado_por := nullif(trim(coalesce(new.invitado_por, '')), '');
  new.restricciones := nullif(trim(coalesce(new.restricciones, '')), '');
  if not new.asistira then new.acompanantes := 0; end if;
  new.created_at := now();
  return new;
end; $$;
drop trigger if exists choco_invitados_limpia on public.choco_invitados;
create trigger choco_invitados_limpia before insert on public.choco_invitados
  for each row execute function public.choco_invitados_limpia();

grant insert on public.choco_invitados to anon, authenticated;
grant select, delete on public.choco_invitados to authenticated;
revoke all on function public.choco_invitados_cupo() from public;
grant execute on function public.choco_invitados_cupo() to anon, authenticated;
grant execute on function public.choco_rsvp_abierto() to anon, authenticated;
