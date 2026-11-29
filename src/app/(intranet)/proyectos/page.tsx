/* eslint-disable @next/next/no-img-element -- imágenes subidas por el equipo */
import Link from "next/link";
import { ArrowRight, ListChecks, Pencil, Rocket } from "lucide-react";
import Avatar from "@/components/Avatar";
import PageHeader from "@/components/PageHeader";
import { Label, btnDark, card, inputCls } from "@/components/ui";
import { requireMe } from "@/lib/me";
import { updateProject } from "./actions";
import SubmitButton from "@/components/SubmitButton";

export default async function ProyectosPage() {
  const { supabase, isAdmin, ledProjects } = await requireMe();
  const [{ data: projects }, { data: tasks }, { data: people }] = await Promise.all([
    supabase.from("projects").select("*").order("sort"),
    supabase.from("tasks").select("project_id,estado").not("project_id", "is", null),
    supabase.from("members").select("id,full_name,avatar_url").eq("es_prueba", false).neq("estado", "Miembro retirado").order("full_name"),
  ]);
  const person = new Map((people ?? []).map((m) => [m.id, m]));

  return (
    <>
      <PageHeader icon={Rocket} title="Proyectos" subtitle="Lo que construimos en Eco Motors" />
      <div className="stagger grid gap-6 sm:grid-cols-2">
        {projects?.map((p) => {
          const pt = tasks?.filter((t) => t.project_id === p.id) ?? [];
          const open = pt.filter((t) => !["Completada y validada", "Cancelada"].includes(t.estado)).length;
          const lead = p.lead_id ? person.get(p.lead_id) : null;
          const mine = ledProjects.some((x) => x.id === p.id);
          return (
            <article key={p.id} className={`${card} overflow-hidden`}>
              <div className="racing-stripes relative flex h-44 items-center justify-center bg-black">
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <span className="text-6xl">{p.emoji}</span>
                )}
              </div>
              <div className="p-5">
                <h2 className="text-lg font-bold">{p.name}</h2>
                <p className="mt-1 text-sm text-neutral-600">{p.description}</p>
                {lead && (
                  <Link href={`/directorio/${lead.id}`} className="mt-3 flex items-center gap-2 text-sm hover:text-brand-600">
                    <Avatar name={lead.full_name} src={lead.avatar_url} size={28} />
                    <span><span className="block text-xs text-neutral-500">Encargado/a del proyecto</span>{lead.full_name}</span>
                  </Link>
                )}
                <p className="mt-3 flex items-center gap-1.5 text-xs text-neutral-500">
                  <ListChecks className="h-4 w-4" /> {open} tareas abiertas · {pt.length} en total
                </p>
                {mine && (
                  <Link href="/tareas?vista=proyecto" className="group mt-3 inline-flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-100">
                    Ver y dejar tareas de {p.name} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </Link>
                )}
                {isAdmin && (
                  <details className="mt-4">
                    <summary className="flex cursor-pointer items-center gap-1.5 text-sm text-brand-600">
                      <Pencil className="h-3.5 w-3.5" /> Editar
                    </summary>
                    <form action={updateProject} className="mt-3 space-y-3">
                      <input type="hidden" name="id" value={p.id} />
                      <textarea name="description" rows={3} defaultValue={p.description ?? ""} className={inputCls} />
                      {"lead_id" in p && (
                        <Label label="Encargado/a del proyecto">
                          <select name="lead_id" defaultValue={p.lead_id ?? ""} className={inputCls}>
                            <option value="">— Sin encargado/a —</option>
                            {people?.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}
                          </select>
                          <span className="mt-1 block text-xs text-neutral-500">Podrá dejar tareas del proyecto a integrantes de cualquier área, revisarlas y validarlas.</span>
                        </Label>
                      )}
                      <input name="image" type="file" accept="image/*" className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-100 file:px-3 file:py-2" />
                      <SubmitButton className={btnDark}>Guardar</SubmitButton>
                    </form>
                  </details>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-neutral-500">
        Para enlazar una tarea a un proyecto, elígelo en el campo «Proyecto» al crearla en <Link href="/tareas" className="text-brand-600 hover:underline">Tareas</Link>.
      </p>
    </>
  );
}
