"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireWriter } from "@/lib/me";
import { importFromNotion } from "@/lib/notion-import";
import { failBack } from "@/lib/action-error";

async function admin() {
  const me = await requireWriter();
  if (!me.isAdmin) await failBack("Solo coordinación puede hacer esto.");
  return me;
}
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim() || null;

export async function runNotionImport() {
  const { supabase } = await admin();
  const r = await importFromNotion(supabase);
  revalidatePath("/", "layout");
  redirect(`/admin?ok=${encodeURIComponent(`Importados ${r.members} integrantes y ${r.events} actividades desde Notion.`)}`);
}

export async function saveMember(formData: FormData) {
  const { supabase } = await admin();
  const id = s(formData, "id");
  const row = {
    full_name: s(formData, "full_name") ?? "Sin nombre",
    unit_id: s(formData, "unit_id") ?? "por-asignar",
    rol: s(formData, "rol") ?? "Integrante",
    estado: s(formData, "estado") ?? "Activo",
    condicion: s(formData, "condicion") ?? "Miembro confirmado",
    email: s(formData, "email")?.toLowerCase() ?? null,
  };
  const { error } = id
    ? await supabase.from("members").update(row).eq("id", id)
    : await supabase.from("members").insert(row);
  if (error) await failBack(error.message.includes("members_email_key") ? "Ese correo ya está en otra ficha." : error.message);
  revalidatePath("/admin");
  revalidatePath("/directorio");
}

/**
 * Quitar a alguien del equipo.
 *  · modo «baja»: queda como «Miembro retirado», conserva su historial y su cuenta se bloquea.
 *  · modo «borrar»: borra su ficha, su cuenta y su historial (para duplicados o errores).
 */
export async function darDeBajaMiembro(formData: FormData) {
  await quitarMiembro(formData, "baja");
}
export async function borrarMiembro(formData: FormData) {
  await quitarMiembro(formData, "borrar");
}

async function quitarMiembro(formData: FormData, modo: "baja" | "borrar") {
  const { supabase, member: yo } = await admin();
  const id = s(formData, "id");
  if (!id) await failBack("Falta elegir a la persona.");
  if (id === yo?.id) await failBack("No puedes quitarte a ti mismo.");
  const { data: m } = await supabase.from("members").select("full_name,estado").eq("id", id!).maybeSingle();
  if (!m) await failBack("Esa ficha ya no existe.");

  let ok: string;
  if (modo === "baja") {
    const { error } = await supabase.from("members").update({ estado: "Miembro retirado" }).eq("id", id!);
    if (error) await failBack(error.message);
    ok = `${m!.full_name} quedó dado/a de baja: ya no puede entrar y no aparece en las listas. Su historial se conserva.`;
  } else {
    const { error } = await supabase.rpc("admin_borrar_miembro", { p_member: id });
    if (error) {
      await failBack(
        error.message.includes("admin_borrar_miembro")
          ? "Falta correr el SQL 16 (16_quitar_integrantes.sql) en Supabase."
          : error.message,
      );
    }
    ok = `${m!.full_name} fue borrado/a para siempre, con su cuenta y su historial.`;
  }
  revalidatePath("/", "layout");
  redirect(`/admin?ok=${encodeURIComponent(ok)}`);
}

/** Quita la pausa de inicio de sesión de un correo (SQL 17). */
export async function quitarPausaLogin(formData: FormData) {
  const { supabase } = await admin();
  const email = s(formData, "email");
  if (!email) await failBack("Falta el correo.");
  const { error } = await supabase.rpc("admin_desbloquear_login", { p_email: email });
  if (error) await failBack(error.message);
  revalidatePath("/admin");
  redirect(`/admin?ok=${encodeURIComponent(`Listo: ${email} ya puede volver a intentar.`)}`);
}
