"use server";

import { createClient } from "@/lib/supabase/server";

export type InvitadoState = { error?: string; ok?: boolean; nombre?: string; asistira?: boolean } | undefined;

const txt = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

/** Confirmación de un invitado externo (sin cuenta). Solo agrega su respuesta. */
export async function confirmarInvitado(_: InvitadoState, formData: FormData): Promise<InvitadoState> {
  // Campo trampa: las personas no lo ven; los robots lo llenan
  if (txt(formData, "sitio", 50)) return { ok: true, nombre: "", asistira: true };
  const nombre = txt(formData, "nombre", 120).replace(/\s+/g, " ");
  if (nombre.length < 2) return { error: "Escribe tu nombre y apellido." };
  const v = formData.get("asistira");
  if (v !== "si" && v !== "no") return { error: "Elige «Sí, voy» o «No podré»." };
  const asistira = v === "si";
  const acompanantes = asistira ? Math.min(5, Math.max(0, Math.trunc(Number(formData.get("acompanantes") ?? 0)) || 0)) : 0;
  const supabase = await createClient();
  const { error } = await supabase.from("choco_invitados").insert({
    nombre,
    asistira,
    acompanantes,
    celular: txt(formData, "celular", 30) || null,
    invitado_por: txt(formData, "invitado_por", 120) || null,
    restricciones: asistira ? txt(formData, "restricciones", 200) || null : null,
  });
  if (error) {
    if (/row-level security/i.test(error.message)) return { error: "La confirmación ya está cerrada. Escribe a quien te invitó." };
    if (/does not exist|schema cache/i.test(error.message)) return { error: "La confirmación se abre muy pronto. Inténtalo en un rato." };
    return { error: "No se pudo guardar. Inténtalo de nuevo." };
  }
  return { ok: true, nombre: nombre.split(" ")[0], asistira };
}
