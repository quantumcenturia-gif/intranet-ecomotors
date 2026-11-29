-- =====================================================================
-- 12 · Encargado de proyecto (p. ej. HYDRA)
-- Quien dirige un proyecto puede dejar tareas DE ESE PROYECTO a cualquier
-- integrante de cualquier área, verlas todas, revisarlas y validarlas
-- (las horas se suman igual que siempre). No se vuelve encargado del área:
-- no abre asistencias, no aprueba Seguridad ni ve las demás tareas del área.
-- Se puede ejecutar más de una vez.
-- =====================================================================

alter table public.projects add column if not exists lead_id uuid references public.members(id) on delete set null;

-- ¿Dirijo este proyecto?
create or replace function public.leads_project(p text)
returns boolean language sql stable security definer set search_path = public as $$
  select p is not null and exists (
    select 1 from public.projects x where x.id = p and x.lead_id = (public.my_member()).id
  );
$$;
grant execute on function public.leads_project(text) to authenticated;

-- ¿Puedo gestionar esta tarea? (encargado/a de su área o encargado/a de su proyecto)
create or replace function public.can_manage_task(t public.tasks)
returns boolean language sql stable security definer set search_path = public as $$
  select public.can_manage_unit(t.unit_id) or public.leads_project(t.project_id);
$$;
grant execute on function public.can_manage_task(public.tasks) to authenticated;

-- ---------- Ver tareas: se añade «las de mi proyecto» ----------
create or replace function public.can_see_task(t public.tasks)
returns boolean language sql stable security definer set search_path = public as $$
  select public.can_manage_unit(t.unit_id)
      or public.leads_project(t.project_id)
      or (t.riesgo <> 'Bajo' and public.is_safety())
      or exists (
        select 1 from public.members m where m.id = (public.my_member()).id
          and (m.id = t.assignee_id or m.id = t.created_by or m.unit_id = t.unit_id
               or (t.convocatoria and public.unit_in_subtree(m.unit_id, t.unit_id)))
      )
      or exists (select 1 from public.task_participants p where p.task_id = t.id and p.member_id = (public.my_member()).id)
      or exists (
        with recursive down as (
          select c.id, c.assignee_id, c.unit_id from public.tasks c where c.parent_id = t.id
          union all
          select c.id, c.assignee_id, c.unit_id from public.tasks c join down on c.parent_id = down.id
        )
        select 1 from down join public.members m on m.id = (public.my_member()).id
        where down.assignee_id = m.id or down.unit_id = m.unit_id or public.can_manage_unit(down.unit_id)
           or exists (select 1 from public.task_participants p where p.task_id = down.id and p.member_id = m.id)
      );
$$;

-- ---------- Crear, editar y borrar ----------
drop policy if exists "crear tareas" on public.tasks;
create policy "crear tareas" on public.tasks for insert to authenticated with check (
  public.can_manage_unit(unit_id)
  or public.leads_project(project_id)
  or (tipo = 'Del integrante' and assignee_id = (public.my_member()).id and unit_id = (public.my_member()).unit_id)
);
drop policy if exists "editar tareas" on public.tasks;
create policy "editar tareas" on public.tasks for update to authenticated using (
  public.can_manage_unit(unit_id) or public.leads_project(project_id) or assignee_id = (public.my_member()).id
);
drop policy if exists "borrar tareas" on public.tasks;
create policy "borrar tareas" on public.tasks for delete to authenticated using (
  public.can_manage_unit(unit_id) or public.leads_project(project_id)
);

-- Quien no gestiona la tarea solo cambia su avance y su entrega
create or replace function public.tasks_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' and not public.can_manage_task(old) then
    if new.estado not in ('Pendiente','En proceso','En revisión') and new.estado <> old.estado then
      raise exception 'Solo el encargado puede validar u observar una tarea';
    end if;
    new.title := old.title; new.description := old.description; new.unit_id := old.unit_id;
    new.assignee_id := old.assignee_id; new.created_by := old.created_by; new.parent_id := old.parent_id;
    new.project_id := old.project_id; new.tipo := old.tipo; new.prioridad := old.prioridad;
    new.fecha_asignacion := old.fecha_asignacion; new.fecha_limite := old.fecha_limite;
    new.revisor_id := old.revisor_id; new.resultado_revision := old.resultado_revision;
    new.revisado_at := old.revisado_at; new.horas := old.horas; new.convocatoria := old.convocatoria;
  end if;
  return new;
end; $$;

-- Seguridad: el encargado del proyecto también puede indicar riesgo, EPP, fecha y lugar
create or replace function public.tasks_safety()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  safety boolean := public.is_safety();
  cambio_trabajo boolean;
  madre public.tasks;
begin
  if tg_op = 'INSERT' then
    new.seguridad_estado := case when public.riesgo_nivel(new.riesgo) >= 1 then 'Pendiente' else 'No requiere' end;
    new.seguridad_obs := null; new.seguridad_por := null; new.seguridad_at := null;
    -- Una subtarea de un trabajo ya aprobado (con igual o mayor riesgo) hereda el permiso
    if new.seguridad_estado = 'Pendiente' and new.parent_id is not null then
      select * into madre from public.tasks where id = new.parent_id;
      if madre.seguridad_estado in ('Aprobada','Aprobada con condiciones')
         and public.riesgo_nivel(madre.riesgo) >= public.riesgo_nivel(new.riesgo) then
        new.seguridad_estado := madre.seguridad_estado; new.seguridad_obs := madre.seguridad_obs;
        new.seguridad_por := madre.seguridad_por; new.seguridad_at := madre.seguridad_at;
      end if;
    end if;
    return new;
  end if;

  if not safety then
    -- Solo Seguridad decide el permiso
    new.seguridad_estado := old.seguridad_estado; new.seguridad_obs := old.seguridad_obs;
    new.seguridad_por := old.seguridad_por; new.seguridad_at := old.seguridad_at;
    -- Quien no gestiona la tarea no cambia los datos de seguridad
    if not public.can_manage_task(old) then
      new.riesgo := old.riesgo; new.peligros := old.peligros; new.epp := old.epp;
      new.trabajo_inicio := old.trabajo_inicio; new.trabajo_fin := old.trabajo_fin; new.trabajo_lugar := old.trabajo_lugar;
    end if;
    -- Nadie baja el riesgo de un trabajo que ya pasó a Seguridad (solo Seguridad puede reclasificarlo)
    if public.riesgo_nivel(new.riesgo) < public.riesgo_nivel(old.riesgo) and public.riesgo_nivel(old.riesgo) >= 1 then
      new.riesgo := old.riesgo;
    end if;
    cambio_trabajo := new.riesgo is distinct from old.riesgo or new.peligros is distinct from old.peligros
      or new.trabajo_inicio is distinct from old.trabajo_inicio or new.trabajo_fin is distinct from old.trabajo_fin
      or new.trabajo_lugar is distinct from old.trabajo_lugar;
    if public.riesgo_nivel(new.riesgo) >= 1 and (old.seguridad_estado = 'No requiere' or cambio_trabajo) then
      -- Trabajo nuevo de riesgo o trabajo cambiado: vuelve a revisión de Seguridad
      new.seguridad_estado := 'Pendiente'; new.seguridad_por := null; new.seguridad_at := null;
    end if;
  else
    if public.riesgo_nivel(new.riesgo) = 0 then
      new.seguridad_estado := 'No requiere';
    elsif new.seguridad_estado = 'No requiere' then
      new.seguridad_estado := 'Pendiente';
    end if;
    if new.seguridad_estado is distinct from old.seguridad_estado or new.seguridad_obs is distinct from old.seguridad_obs then
      new.seguridad_por := (public.my_member()).id; new.seguridad_at := now();
    end if;
  end if;

  -- Sin permiso de Seguridad el trabajo no empieza ni se valida
  if new.seguridad_estado in ('Pendiente','Rechazada')
     and new.estado in ('En proceso','En revisión','Completada y validada')
     and new.estado is distinct from old.estado then
    raise exception 'Este trabajo es de riesgo %: necesita la aprobación de Seguridad antes de empezar o validarse.', lower(new.riesgo);
  end if;
  return new;
end; $$;

-- ---------- Colaboradores y evidencias ----------
drop policy if exists "gestionar colaboradores" on public.task_participants;
create policy "gestionar colaboradores" on public.task_participants for all to authenticated
  using (exists (select 1 from public.tasks t where t.id = task_id
                 and (public.can_manage_task(t) or t.created_by = (public.my_member()).id)))
  with check (exists (select 1 from public.tasks t where t.id = task_id
                 and (public.can_manage_task(t) or t.created_by = (public.my_member()).id)));

drop policy if exists "subir evidencias" on public.task_files;
create policy "subir evidencias" on public.task_files for insert to authenticated with check (
  exists (select 1 from public.tasks t where t.id = task_id
          and (public.can_manage_task(t) or t.assignee_id = (public.my_member()).id
               or exists (select 1 from public.task_participants p where p.task_id = t.id and p.member_id = (public.my_member()).id)))
);

-- ---------- Convocatorias del proyecto: el encargado del proyecto también elige ----------
create or replace function public.task_volunteer_decide(p_volunteer bigint, p_accept boolean)
returns void language plpgsql security definer set search_path = public as $$
declare
  v public.task_volunteers;
  t public.tasks;
  m public.members;
  me public.members := public.my_member();
  sub bigint;
begin
  select * into v from public.task_volunteers where id = p_volunteer;
  select * into t from public.tasks where id = v.task_id;
  if t.id is null or not (public.can_manage_task(t) or t.created_by = me.id) then
    raise exception 'Solo quien publicó la convocatoria o un responsable del área puede decidir';
  end if;
  if v.estado <> 'Pendiente' then raise exception 'Esta solicitud ya fue respondida'; end if;
  select * into m from public.members where id = v.member_id;

  if p_accept then
    insert into public.tasks (title, description, unit_id, assignee_id, created_by, parent_id, project_id, tipo, prioridad, fecha_limite, horas,
                              riesgo, peligros, epp, trabajo_inicio, trabajo_fin, trabajo_lugar)
    values (t.title, t.description, m.unit_id, m.id, me.id, t.id, t.project_id, 'Coordinación con subárea', t.prioridad, t.fecha_limite, t.horas,
            t.riesgo, t.peligros, t.epp, t.trabajo_inicio, t.trabajo_fin, t.trabajo_lugar)
    returning id into sub;
    update public.task_volunteers set estado = 'Aceptado', subtask_id = sub where id = v.id;
  else
    update public.task_volunteers set estado = 'Rechazado' where id = v.id;
    perform public.notify(m.id, me.id, 'No fuiste seleccionado/a esta vez', t.title, '/tareas/' || t.id);
  end if;
end; $$;

-- ---------- Moisés Dolores dirige HYDRA ----------
update public.projects
   set lead_id = (select id from public.members where lower(email) = 'moises.dolores.m@uni.pe' limit 1)
 where id = 'hydra';
