-- =====================================================================
-- 14 · ChocoEMU: enlace nuevo para UNA sola persona
-- Antes, «Generar enlaces» siempre rehacía los de todos (y anulaba los ya
-- enviados). Ahora se puede pedir uno nuevo solo para quien lo perdió.
-- Se puede ejecutar más de una vez.
-- =====================================================================
drop function if exists public.admin_crear_invitaciones(int);

create or replace function public.admin_crear_invitaciones(p_dias int default 21, p_member uuid default null)
returns table (member_id uuid, full_name text, email text, token text)
language plpgsql security definer set search_path = public, extensions as $$
declare
  r record;
  t text;
begin
  if not public.is_admin() then raise exception 'Solo coordinación puede generar invitaciones'; end if;
  for r in select * from public.admin_sin_acceso() s where p_member is null or s.member_id = p_member loop
    -- Un enlace nuevo anula los anteriores sin usar de esa persona (solo de esa persona)
    delete from public.invitaciones_cuenta i where i.member_id = r.member_id and i.used_at is null;
    t := encode(extensions.gen_random_bytes(24), 'hex');
    insert into public.invitaciones_cuenta (token_hash, member_id, created_by, expires_at)
    values (encode(extensions.digest(t, 'sha256'), 'hex'), r.member_id, (public.my_member()).id,
            now() + make_interval(days => greatest(1, least(coalesce(p_dias, 21), 60))));
    member_id := r.member_id; full_name := r.full_name; email := lower(trim(r.email)); token := t;
    return next;
  end loop;
end; $$;

revoke all on function public.admin_crear_invitaciones(int, uuid) from public, anon;
grant execute on function public.admin_crear_invitaciones(int, uuid) to authenticated;
