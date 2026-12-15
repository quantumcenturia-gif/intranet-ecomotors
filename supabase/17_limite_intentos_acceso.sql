-- 17 · Límite de intentos para iniciar sesión
--
-- · Un correo con 5 contraseñas equivocadas seguidas queda en pausa 15 minutos.
-- · Una misma red (IP) con 30 fallos en 15 minutos también queda en pausa 15 minutos
--   (más alto, porque en la UNI muchos comparten la misma red).
-- · Entrar bien borra la cuenta de fallos de ese correo.
-- · Coordinación ve los intentos fallidos recientes y puede quitar la pausa.
-- · «¿Olvidaste tu contraseña?» sigue funcionando aunque haya pausa.
-- Se guarda solo lo necesario (correo escrito, IP, hora) y se borra a los 30 días.
--
-- Se puede correr más de una vez sin problema.

create table if not exists public.login_intentos (
  id bigint generated always as identity primary key,
  email text not null,
  ip text,
  ok boolean not null,
  creado timestamptz not null default now()
);
create index if not exists login_intentos_email on public.login_intentos (email, creado desc);
create index if not exists login_intentos_ip on public.login_intentos (ip, creado desc);
alter table public.login_intentos enable row level security;
drop policy if exists "coordinacion ve intentos" on public.login_intentos;
create policy "coordinacion ve intentos" on public.login_intentos for select to authenticated using (public.real_is_admin());
revoke all on public.login_intentos from anon, authenticated;
grant select on public.login_intentos to authenticated;

-- Fallos de un correo desde su último acceso correcto, dentro de la ventana
create or replace function public.login_fallos_email(p_email text, p_desde timestamptz)
returns table (n int, ultimo timestamptz) language sql stable security definer set search_path = public as $$
  select count(*)::int, max(creado) from public.login_intentos i
  where i.email = lower(trim(p_email)) and not i.ok and i.creado > p_desde
    and i.id > coalesce((select max(o.id) from public.login_intentos o where o.email = i.email and o.ok), 0);
$$;
revoke all on function public.login_fallos_email(text, timestamptz) from public, anon, authenticated;

-- Segundos que hay que esperar antes de volver a intentar (0 = puede intentar)
create or replace function public.login_espera(p_email text, p_ip text)
returns int language plpgsql stable security definer set search_path = public as $$
declare
  ventana interval := interval '15 minutes';
  f record;
  n_ip int; ult_ip timestamptz;
  espera int := 0;
begin
  select * into f from public.login_fallos_email(p_email, now() - ventana);
  if f.n >= 5 then
    espera := greatest(espera, ceil(extract(epoch from f.ultimo + ventana - now()))::int);
  end if;
  if coalesce(p_ip, '') <> '' then
    select count(*), max(creado) into n_ip, ult_ip from public.login_intentos
    where ip = p_ip and not ok and creado > now() - ventana;
    if n_ip >= 30 then
      espera := greatest(espera, ceil(extract(epoch from ult_ip + ventana - now()))::int);
    end if;
  end if;
  return greatest(espera, 0);
end; $$;

-- Anota un intento fallido y devuelve cuántos le quedan a ese correo antes de la pausa
create or replace function public.login_registrar_fallo(p_email text, p_ip text)
returns int language plpgsql security definer set search_path = public as $$
declare f record;
begin
  if char_length(coalesce(p_email, '')) between 3 and 200 then
    insert into public.login_intentos (email, ip, ok) values (lower(trim(p_email)), left(p_ip, 64), false);
  end if;
  delete from public.login_intentos where creado < now() - interval '30 days';
  select * into f from public.login_fallos_email(p_email, now() - interval '15 minutes');
  return greatest(5 - f.n, 0);
end; $$;

-- Anota que la persona con sesión entró bien (solo puede hacerlo ella misma)
create or replace function public.login_registrar_exito(p_ip text)
returns void language plpgsql security definer set search_path = public as $$
declare mail text;
begin
  select lower(email) into mail from auth.users where id = auth.uid();
  if mail is null then return; end if;
  insert into public.login_intentos (email, ip, ok) values (mail, left(p_ip, 64), true);
end; $$;

-- Coordinación quita la pausa de un correo
create or replace function public.admin_desbloquear_login(p_email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.real_is_admin() then raise exception 'Solo coordinación puede hacer esto.'; end if;
  delete from public.login_intentos where email = lower(trim(p_email)) and not ok;
end; $$;

revoke all on function public.login_espera(text, text) from public;
revoke all on function public.login_registrar_fallo(text, text) from public;
revoke all on function public.login_registrar_exito(text) from public, anon;
revoke all on function public.admin_desbloquear_login(text) from public, anon;
grant execute on function public.login_espera(text, text) to anon, authenticated;
grant execute on function public.login_registrar_fallo(text, text) to anon, authenticated;
grant execute on function public.login_registrar_exito(text) to authenticated;
grant execute on function public.admin_desbloquear_login(text) to authenticated;
