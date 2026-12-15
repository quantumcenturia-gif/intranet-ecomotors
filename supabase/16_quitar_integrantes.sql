-- 16 · Quitar integrantes desde Administración
--
-- Dos formas de quitar a alguien:
--  1) «Dar de baja»: Estado = «Miembro retirado». Se conserva su historial (horas, asistencias, tareas),
--     desaparece de las listas y su cuenta queda BLOQUEADA (no puede entrar). Se revierte poniendo
--     el estado en «Activo» otra vez: la cuenta se desbloquea sola.
--  2) «Borrar para siempre»: borra la ficha, su cuenta y su historial. Para duplicados o errores.
--     Si la ficha venía de Notion, se anota para que «Importar desde Notion» no la vuelva a crear.
--
-- Se puede correr más de una vez sin problema.

-- Fichas borradas que venían de Notion: la importación las salta
create table if not exists public.members_borrados (
  notion_id text primary key,
  nombre text,
  borrado_por uuid,
  borrado_at timestamptz not null default now()
);
alter table public.members_borrados enable row level security;
drop policy if exists "coordinacion ve borrados" on public.members_borrados;
create policy "coordinacion ve borrados" on public.members_borrados for select to authenticated using (public.is_admin());
drop policy if exists "coordinacion libera borrados" on public.members_borrados;
create policy "coordinacion libera borrados" on public.members_borrados for delete to authenticated using (public.is_admin());
revoke all on public.members_borrados from anon;
grant select, delete on public.members_borrados to authenticated;

-- Bloquea o desbloquea la cuenta de una persona y cierra sus sesiones abiertas
create or replace function public.members_bloquear_cuenta(p_user uuid, p_bloquear boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_user is null then return; end if;
  if p_bloquear then
    update auth.users set banned_until = now() + interval '100 years' where id = p_user;
    -- sin sesiones ni tokens de renovación: tiene que volver a entrar, y ya no puede
    if to_regclass('auth.refresh_tokens') is not null then
      execute 'delete from auth.refresh_tokens where user_id = $1' using p_user::text;
    end if;
    if to_regclass('auth.sessions') is not null then
      execute 'delete from auth.sessions where user_id = $1' using p_user;
    end if;
  else
    update auth.users set banned_until = null where id = p_user;
  end if;
end; $$;
revoke all on function public.members_bloquear_cuenta(uuid, boolean) from public, anon, authenticated;

-- Al cambiar el estado (o al enlazar una cuenta), la cuenta sigue al estado
create or replace function public.members_acceso_por_estado()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  antes boolean := tg_op = 'UPDATE' and old.estado = 'Miembro retirado';
  ahora boolean := new.estado = 'Miembro retirado';
begin
  if new.profile_id is null then return new; end if;
  if ahora and new.profile_id = auth.uid() then
    raise exception 'No puedes darte de baja a ti mismo.';
  end if;
  if ahora and (not antes or old.profile_id is distinct from new.profile_id) then
    perform public.members_bloquear_cuenta(new.profile_id, true);
  elsif antes and not ahora then
    perform public.members_bloquear_cuenta(new.profile_id, false);
  end if;
  return new;
end; $$;
drop trigger if exists members_acceso_por_estado on public.members;
create trigger members_acceso_por_estado
  after insert or update of estado, profile_id on public.members
  for each row execute function public.members_acceso_por_estado();

-- Borrar para siempre: ficha + cuenta + historial (las tablas relacionadas ya borran en cascada)
create or replace function public.admin_borrar_miembro(p_member uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  m public.members;
begin
  if not public.real_is_admin() then raise exception 'Solo coordinación puede borrar integrantes.'; end if;
  select * into m from public.members where id = p_member;
  if m.id is null then raise exception 'Esa ficha ya no existe.'; end if;
  if m.es_prueba then raise exception 'Las fichas de vista previa no se borran desde aquí.'; end if;
  if m.profile_id is not null and m.profile_id = auth.uid() then
    raise exception 'No puedes borrar tu propia ficha.';
  end if;

  if m.notion_id is not null then
    insert into public.members_borrados (notion_id, nombre, borrado_por)
    values (m.notion_id, m.full_name, auth.uid())
    on conflict (notion_id) do update set nombre = excluded.nombre, borrado_por = excluded.borrado_por, borrado_at = now();
  end if;

  delete from public.members where id = m.id;
  -- su cuenta (y con ella su perfil) también se va: nadie queda con acceso sin ficha
  if m.profile_id is not null then
    delete from auth.users where id = m.profile_id;
  end if;
  return m.full_name;
end; $$;
revoke all on function public.admin_borrar_miembro(uuid) from public, anon;
grant execute on function public.admin_borrar_miembro(uuid) to authenticated;

-- Quien ya estaba como «Miembro retirado» antes de este cambio: bloquear su cuenta ahora
do $$
declare r record;
begin
  for r in select profile_id from public.members where estado = 'Miembro retirado' and profile_id is not null loop
    perform public.members_bloquear_cuenta(r.profile_id, true);
  end loop;
end $$;
