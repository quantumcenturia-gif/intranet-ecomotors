-- =====================================================================
-- 13 · ChocoEMU 2026 (chocolatada de fin de año)
--  · Confirmar asistencia (con acompañantes y restricciones alimentarias)
--  · Votación de las 25 nominaciones: un voto por persona y nominación
--  · Resultados solo para coordinación (podio 1-2-3)
--  · Enlaces de invitación para quienes nunca entraron a la intranet:
--    crean su propia contraseña sin que nadie se la envíe por correo
-- Se puede ejecutar más de una vez.
-- =====================================================================

-- ---------- Configuración (una sola fila) ----------
create table if not exists public.choco_config (
  id int primary key default 1 check (id = 1),
  evento_inicio timestamptz not null default '2026-12-19 14:00:00-05',
  votacion_cierre timestamptz not null default '2026-12-18 23:59:00-05',
  autovoto boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.choco_config (id) values (1) on conflict (id) do nothing;

alter table public.choco_config enable row level security;
drop policy if exists "ver config choco" on public.choco_config;
create policy "ver config choco" on public.choco_config for select to authenticated using (true);
drop policy if exists "coordinación edita config choco" on public.choco_config;
create policy "coordinación edita config choco" on public.choco_config for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Nominaciones ----------
create table if not exists public.choco_nominaciones (
  id int primary key,
  bloque text not null,
  titulo text not null,
  frase text not null
);
alter table public.choco_nominaciones enable row level security;
drop policy if exists "ver nominaciones" on public.choco_nominaciones;
create policy "ver nominaciones" on public.choco_nominaciones for select to authenticated using (true);

insert into public.choco_nominaciones (id, bloque, titulo, frase) values
 (1,'Liderazgo y taller','EL/LA DICTADOR(A)','Aquí no se vota: se hace lo que dice… y sale bien.'),
 (2,'Liderazgo y taller','EL/LA INMORTAL DEL LAB','Más horas en el semillero que en su casa. ¿Paga alquiler aquí?'),
 (3,'Liderazgo y taller','TAREA COMPLETADA™','Entrega todo a tiempo… y a veces hasta antes. Una leyenda.'),
 (4,'Liderazgo y taller','CORAZÓN DEL EQUIPO','Siempre está, siempre ayuda, nunca dice que no.'),
 (5,'Liderazgo y taller','LOGÍSTICA NINJA','Consigue lo que nadie sabía que faltaba… antes de que falte.'),
 (6,'Liderazgo y taller','EL/LA MACGYVER DE LA PISTA','Cinta, cintillos y fe: no hay falla que se le resista.'),
 (7,'Corazones del equipo','EL/LA MÁS FIESTERO(A)','Viernes, sábado y domingo: si hay fiesta, ya está en camino.'),
 (8,'Corazones del equipo','EL/LA ROMPECORAZONES','Deja en visto a medio equipo… y aun así todos le escriben.'),
 (9,'Corazones del equipo','EL/LA ENAMORADIZO(A)','Se enamora a primera vista… de una persona distinta cada semana.'),
 (10,'Corazones del equipo','EL/LA ARRASA CACHIMBOS(AS)','Empieza el ciclo y ya sabe quiénes son los nuevos… y su número.'),
 (11,'Corazones del equipo','SOLTERO(A) CODICIADO(A)','Inteligente, ingeniero(a) y disponible. ¿Qué más quieren?'),
 (12,'Corazones del equipo','NO SUPERA A SU EX','Ya pasaron meses… pero sigue viendo sus historias.'),
 (13,'Corazones del equipo','EL/LA MÁS FRÍO(A)','Un "ok" es su máxima expresión de cariño.'),
 (14,'Corazones del equipo','EL/LA MÁS FLORERO','Siempre está presente… pero nadie sabe exactamente qué hace.'),
 (15,'Corazones del equipo','EL/LA TIKTOKER DEL EQUIPO','Si no hay video, no pasó. Siempre listo(a) para el próximo trend.'),
 (16,'En pista','PILOTO FANTASMA','Siempre dice "ya voy"… las pruebas siguen esperando.'),
 (17,'En pista','PILOTO MÁS PUNTUAL','Llega a la hora exacta, siempre. Su reloj es un cronómetro.'),
 (18,'En pista','PILOTO REVELACIÓN','Se subió al auto y demostró que nació para la pista.'),
 (19,'En pista','MIEMBRO REVELACIÓN','Llegó al equipo y en poco tiempo se volvió imprescindible.'),
 (20,'Ingeniería','QUEMADOR(A) OFICIAL DE COMPONENTES','Primero lo prueba, después pregunta… por eso ha quemado más placas que horas de sueño.'),
 (21,'Ingeniería','RENDER ETERNO','Lleva meses al 90 %… y la barra de progreso no se mueve.'),
 (22,'Ingeniería','EL/LA MÁS BRAVO(A) EN SOLIDWORKS','Lo que otros dibujan en papel, ya lo tiene ensamblado en 3D.'),
 (23,'Ingeniería','ÚLTIMO MINUTO, MÁXIMO RESULTADO','Lo hace todo en la última hora… y le queda perfecto.'),
 (24,'Ingeniería','MODO EXAMEN','En parciales desaparece del grupo. Vuelve en vacaciones.'),
 (25,'Ingeniería','FIBRA DE CARBONO HUMANA','De tanto trabajar con la fibra, ya es de fibra: ligero(a), resistente e indestructible.')
on conflict (id) do update set bloque = excluded.bloque, titulo = excluded.titulo, frase = excluded.frase;

-- ¿Quién participa? Miembros activos de verdad (no las fichas de la vista previa)
create or replace function public.choco_participa(p uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members m where m.id = p and m.estado = 'Activo' and not m.es_prueba);
$$;

create or replace function public.choco_rsvp_abierto()
returns boolean language sql stable security definer set search_path = public as $$
  select now() < (select evento_inicio from public.choco_config where id = 1);
$$;

create or replace function public.choco_votacion_abierta()
returns boolean language sql stable security definer set search_path = public as $$
  select now() < (select votacion_cierre from public.choco_config where id = 1);
$$;

-- ---------- Asistencia ----------
create table if not exists public.choco_rsvp (
  member_id uuid primary key references public.members(id) on delete cascade,
  asistira boolean not null,
  acompanantes int not null default 0 check (acompanantes between 0 and 5),
  restricciones text check (restricciones is null or char_length(restricciones) <= 200),
  updated_at timestamptz not null default now()
);
alter table public.choco_rsvp enable row level security;

drop policy if exists "ver mi asistencia choco" on public.choco_rsvp;
create policy "ver mi asistencia choco" on public.choco_rsvp for select to authenticated
  using (member_id = (public.my_member()).id or public.is_admin());
drop policy if exists "confirmar asistencia choco" on public.choco_rsvp;
create policy "confirmar asistencia choco" on public.choco_rsvp for insert to authenticated
  with check (member_id = (public.my_member()).id and public.choco_participa(member_id) and public.choco_rsvp_abierto());
drop policy if exists "cambiar asistencia choco" on public.choco_rsvp;
create policy "cambiar asistencia choco" on public.choco_rsvp for update to authenticated
  using (member_id = (public.my_member()).id and public.choco_rsvp_abierto())
  with check (member_id = (public.my_member()).id and public.choco_rsvp_abierto());

create or replace function public.choco_rsvp_touch()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if not new.asistira then new.acompanantes := 0; end if;
  new.restricciones := nullif(trim(new.restricciones), '');
  return new;
end; $$;
drop trigger if exists choco_rsvp_touch on public.choco_rsvp;
create trigger choco_rsvp_touch before insert or update on public.choco_rsvp
  for each row execute function public.choco_rsvp_touch();

-- ---------- Votos ----------
create table if not exists public.choco_votos (
  voter_id uuid not null references public.members(id) on delete cascade,
  nominacion_id int not null references public.choco_nominaciones(id) on delete cascade,
  nominee_id uuid not null references public.members(id) on delete cascade,
  updated_at timestamptz not null default now(),
  primary key (voter_id, nominacion_id)
);
create index if not exists choco_votos_nominee_idx on public.choco_votos(nominacion_id, nominee_id);
alter table public.choco_votos enable row level security;

-- Cada quien ve solo sus votos. Coordinación ve los totales con choco_resultados().
drop policy if exists "ver mis votos" on public.choco_votos;
create policy "ver mis votos" on public.choco_votos for select to authenticated
  using (voter_id = (public.my_member()).id);
drop policy if exists "votar" on public.choco_votos;
create policy "votar" on public.choco_votos for insert to authenticated
  with check (voter_id = (public.my_member()).id and public.choco_participa(voter_id) and public.choco_votacion_abierta());
drop policy if exists "cambiar mi voto" on public.choco_votos;
create policy "cambiar mi voto" on public.choco_votos for update to authenticated
  using (voter_id = (public.my_member()).id and public.choco_votacion_abierta())
  with check (voter_id = (public.my_member()).id and public.choco_votacion_abierta());
drop policy if exists "quitar mi voto" on public.choco_votos;
create policy "quitar mi voto" on public.choco_votos for delete to authenticated
  using (voter_id = (public.my_member()).id and public.choco_votacion_abierta());

create or replace function public.choco_votos_check()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.choco_participa(new.nominee_id) then
    raise exception 'Solo se puede votar por integrantes activos del equipo';
  end if;
  if new.nominee_id = new.voter_id and not (select autovoto from public.choco_config where id = 1) then
    raise exception 'No puedes votar por ti mismo/a';
  end if;
  new.updated_at := now();
  return new;
end; $$;
drop trigger if exists choco_votos_check on public.choco_votos;
create trigger choco_votos_check before insert or update on public.choco_votos
  for each row execute function public.choco_votos_check();

-- ---------- Resultados: solo coordinación ----------
-- Podio por nominación (empates comparten puesto). No muestra quién votó por quién.
create or replace function public.choco_resultados()
returns table (nominacion_id int, nominee_id uuid, full_name text, avatar_url text, votos int, puesto int)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Solo coordinación ve los resultados'; end if;
  return query
    with c as (
      select v.nominacion_id, v.nominee_id, count(*)::int as votos
      from public.choco_votos v
      where public.choco_participa(v.voter_id)
      group by v.nominacion_id, v.nominee_id
    ), r as (
      select c.*, dense_rank() over (partition by c.nominacion_id order by c.votos desc)::int as puesto from c
    )
    select r.nominacion_id, r.nominee_id, m.full_name, m.avatar_url, r.votos, r.puesto
    from r join public.members m on m.id = r.nominee_id
    where r.puesto <= 3
    order by r.nominacion_id, r.puesto, m.full_name;
end; $$;

-- Cuántas personas votaron y cuántas nominaciones completó cada una (sin revelar votos)
create or replace function public.choco_participacion()
returns table (votantes int, votos int)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Solo coordinación'; end if;
  return query
    select count(distinct v.voter_id)::int, count(*)::int
    from public.choco_votos v where public.choco_participa(v.voter_id);
end; $$;

-- ---------- Quienes nunca entraron ----------
-- Sin cuenta, o con cuenta pero sin haber iniciado sesión / sin cambiar la contraseña inicial.
create or replace function public.admin_sin_acceso()
returns table (member_id uuid, full_name text, email text, unit_id text, tiene_cuenta boolean, ultimo_acceso timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Solo coordinación'; end if;
  return query
    select m.id, m.full_name, m.email, m.unit_id, u.id is not null, u.last_sign_in_at
    from public.members m
    left join auth.users u on lower(u.email) = lower(trim(m.email))
    left join public.profiles p on p.id = u.id
    where m.estado = 'Activo' and not m.es_prueba and m.email is not null
      and (u.id is null or u.last_sign_in_at is null or coalesce(p.must_change_password, false))
    order by m.full_name;
end; $$;

-- ---------- Enlaces de invitación (crear contraseña) ----------
-- Solo se guarda el resumen (hash) del código; el código completo solo lo ve
-- coordinación al generarlo, para ponerlo en el correo de cada persona.
create table if not exists public.invitaciones_cuenta (
  token_hash text primary key,
  member_id uuid not null references public.members(id) on delete cascade,
  created_by uuid references public.members(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);
create index if not exists invitaciones_cuenta_member_idx on public.invitaciones_cuenta(member_id);
alter table public.invitaciones_cuenta enable row level security;
-- Sin políticas: solo se usa a través de las funciones de abajo.

create or replace function public.admin_crear_invitaciones(p_dias int default 21)
returns table (member_id uuid, full_name text, email text, token text)
language plpgsql security definer set search_path = public, extensions as $$
declare
  r record;
  t text;
begin
  if not public.is_admin() then raise exception 'Solo coordinación puede generar invitaciones'; end if;
  for r in select * from public.admin_sin_acceso() loop
    -- Un enlace nuevo anula los anteriores sin usar de esa persona
    delete from public.invitaciones_cuenta i where i.member_id = r.member_id and i.used_at is null;
    t := encode(extensions.gen_random_bytes(24), 'hex');
    insert into public.invitaciones_cuenta (token_hash, member_id, created_by, expires_at)
    values (encode(extensions.digest(t, 'sha256'), 'hex'), r.member_id, (public.my_member()).id,
            now() + make_interval(days => greatest(1, least(coalesce(p_dias, 21), 60))));
    member_id := r.member_id; full_name := r.full_name; email := lower(trim(r.email)); token := t;
    return next;
  end loop;
end; $$;

-- Datos para la página «Crear tu contraseña» (sin sesión)
create or replace function public.invitacion_info(p_token text)
returns table (full_name text, email text)
language sql stable security definer set search_path = public, extensions as $$
  select m.full_name, lower(trim(m.email))
  from public.invitaciones_cuenta i join public.members m on m.id = i.member_id
  where i.token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')
    and i.used_at is null and i.expires_at > now() and m.email is not null;
$$;

-- El guardián de fichas (de 07) igual que antes, con una sola excepción: una ficha sin
-- cuenta enlazada puede enlazarse a la cuenta que tiene SU MISMO correo (lo mismo que
-- ya se hace solo al crear la ficha). Así la activación por enlace deja todo enlazado.
create or replace function public.members_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.real_is_admin() then
    if not (old.profile_id is null and new.profile_id is not null and old.email is not null
            and exists (select 1 from public.profiles p
                         where p.id = new.profile_id and lower(p.email) = lower(old.email))) then
      new.profile_id := old.profile_id;
    end if;
    new.unit_id := old.unit_id; new.rol := old.rol; new.estado := old.estado;
    new.condicion := old.condicion; new.email := old.email;
    new.notion_id := old.notion_id; new.es_prueba := old.es_prueba;
  end if;
  return new;
end; $$;

-- Crea la cuenta (o pone la contraseña elegida) y deja el enlace usado. Devuelve el correo.
create or replace function public.activar_cuenta(p_token text, p_password text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  inv public.invitaciones_cuenta;
  m public.members;
  uid uuid;
  mail text;
  ya_activa boolean;
begin
  select * into inv from public.invitaciones_cuenta
   where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')
   for update;
  if inv.token_hash is null or inv.used_at is not null or inv.expires_at <= now() then
    raise exception 'Este enlace ya se usó o venció. Pide uno nuevo a coordinación o usa «¿Olvidaste tu contraseña?».';
  end if;
  if char_length(coalesce(p_password, '')) < 8 then raise exception 'La contraseña debe tener al menos 8 caracteres'; end if;
  select * into m from public.members where id = inv.member_id;
  if m.email is null then raise exception 'Tu ficha no tiene correo. Avisa a coordinación.'; end if;
  mail := lower(trim(m.email));

  select u.id, (u.last_sign_in_at is not null and not coalesce(p.must_change_password, false))
    into uid, ya_activa
    from auth.users u left join public.profiles p on p.id = u.id
   where lower(u.email) = mail;

  if ya_activa then
    update public.invitaciones_cuenta set used_at = now() where token_hash = inv.token_hash;
    raise exception 'Tu cuenta ya está activa: entra con tu contraseña o usa «¿Olvidaste tu contraseña?».';
  end if;

  if uid is null then
    uid := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', mail,
      extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', m.full_name), now(), now(),
      '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), uid, uid::text,
            jsonb_build_object('sub', uid::text, 'email', mail, 'email_verified', true),
            'email', now(), now(), now());
  else
    update auth.users
       set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')),
           email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
     where id = uid;
  end if;

  update public.profiles set must_change_password = false where id = uid;
  update public.members set profile_id = uid where id = m.id and profile_id is null;
  update public.invitaciones_cuenta set used_at = now() where token_hash = inv.token_hash;
  return mail;
end; $$;

-- ---------- Permisos ----------
grant select, update on public.choco_config to authenticated;
grant select on public.choco_nominaciones to authenticated;
grant select, insert, update on public.choco_rsvp to authenticated;
grant select, insert, update, delete on public.choco_votos to authenticated;

revoke all on function public.choco_resultados() from public, anon;
revoke all on function public.choco_participacion() from public, anon;
revoke all on function public.admin_sin_acceso() from public, anon;
revoke all on function public.admin_crear_invitaciones(int) from public, anon;
revoke all on function public.choco_participa(uuid) from public, anon;
grant execute on function public.choco_resultados() to authenticated;
grant execute on function public.choco_participacion() to authenticated;
grant execute on function public.admin_sin_acceso() to authenticated;
grant execute on function public.admin_crear_invitaciones(int) to authenticated;
grant execute on function public.choco_participa(uuid) to authenticated;
grant execute on function public.choco_rsvp_abierto() to authenticated;
grant execute on function public.choco_votacion_abierta() to authenticated;
-- La página «Crear tu contraseña» se abre sin sesión
revoke all on function public.invitacion_info(text) from public;
revoke all on function public.activar_cuenta(text, text) from public;
grant execute on function public.invitacion_info(text) to anon, authenticated;
grant execute on function public.activar_cuenta(text, text) to anon, authenticated;
