"use server";

import { revalidatePath } from "next/cache";
import { PREVIEW_READONLY, requireMe, requireWriter } from "@/lib/me";
import { failBack } from "@/lib/action-error";
import { siteOrigin } from "@/app/login/actions";
import { fromLimaInput } from "@/lib/choco";

export type ChocoState = { ok?: boolean; error?: string; at?: number } | undefined;

/** Mensajes de la base de datos en palabras simples. */
function explica(msg: string) {
  if (/row-level security/i.test(msg)) return "Ya no se puede cambiar: el plazo terminó o tu ficha no participa.";
  if (/does not exist|schema cache/i.test(msg)) return "ChocoEMU aún no está activado en la base de datos. Avisa a coordinación.";
  return msg;
}

export async function guardarAsistencia(_: ChocoState, formData: FormData): Promise<ChocoState> {
  const { supabase, member } = await requireWriter();
  if (!member) return { error: "Tu cuenta no está vinculada a una ficha de integrante." };
  const v = formData.get("asistira");
  if (v !== "si" && v !== "no") return { error: "Elige «Sí, voy» o «No podré»." };
  const asistira = v === "si";
  const acompanantes = asistira ? Math.min(5, Math.max(0, Math.trunc(Number(formData.get("acompanantes") ?? 0)) || 0)) : 0;
  const restricciones = asistira ? String(formData.get("restricciones") ?? "").trim().slice(0, 200) || null : null;
  const { error } = await supabase
    .from("choco_rsvp")
    .upsert({ member_id: member.id, asistira, acompanantes, restricciones }, { onConflict: "member_id" });
  if (error) return { error: explica(error.message) };
  revalidatePath("/chocoemu");
  revalidatePath("/");
  return { ok: true, at: Date.now() };
}

/** Guarda los votos de un bloque. Una elección vacía quita el voto de esa nominación. */
export async function guardarVotos(bloque: string, votos: { nominacion_id: number; nominee_id: string | null }[]): Promise<ChocoState> {
  const { supabase, member } = await requireWriter();
  if (!member) return { error: "Tu cuenta no está vinculada a una ficha de integrante." };
  const { data: noms, error: e1 } = await supabase.from("choco_nominaciones").select("id").eq("bloque", bloque);
  if (e1) return { error: explica(e1.message) };
  const validas = new Set((noms ?? []).map((n) => n.id as number));
  const lista = votos.filter((v) => validas.has(v.nominacion_id));
  const poner = lista
    .filter((v) => typeof v.nominee_id === "string" && v.nominee_id)
    .map((v) => ({ voter_id: member.id, nominacion_id: v.nominacion_id, nominee_id: v.nominee_id! }));
  const quitar = lista.filter((v) => !v.nominee_id).map((v) => v.nominacion_id);
  if (poner.length) {
    const { error } = await supabase.from("choco_votos").upsert(poner, { onConflict: "voter_id,nominacion_id" });
    if (error) return { error: explica(error.message) };
  }
  if (quitar.length) {
    const { error } = await supabase.from("choco_votos").delete().eq("voter_id", member.id).in("nominacion_id", quitar);
    if (error) return { error: explica(error.message) };
  }
  revalidatePath("/chocoemu");
  revalidatePath("/");
  return { ok: true, at: Date.now() };
}

// ---------- Coordinación ----------

async function requireCoord() {
  const me = await requireWriter();
  if (!me.isAdmin) await failBack("Solo coordinación puede hacer esto.");
  return me;
}

export async function guardarConfig(_: ChocoState, formData: FormData): Promise<ChocoState> {
  const me = await requireMe();
  if (me.preview) return { error: PREVIEW_READONLY };
  if (!me.isAdmin) return { error: "Solo coordinación puede cambiar las fechas." };
  const cierre = fromLimaInput(String(formData.get("votacion_cierre") ?? ""));
  const inicio = fromLimaInput(String(formData.get("evento_inicio") ?? ""));
  if (!cierre || !inicio) return { error: "Revisa las fechas: falta el día o la hora." };
  if (Date.parse(cierre) > Date.parse(inicio))
    return { error: "El cierre de la votación tiene que ser antes (o a la misma hora) que el inicio del evento." };
  const { data, error } = await me.supabase
    .from("choco_config")
    .update({ votacion_cierre: cierre, evento_inicio: inicio, autovoto: formData.get("autovoto") === "on", updated_at: new Date().toISOString() })
    .eq("id", 1)
    .select("id");
  if (error) return { error: explica(error.message) };
  if (!data?.length) return { error: "No se guardó: tu cuenta no tiene permiso para cambiar la configuración." };
  revalidatePath("/chocoemu", "layout");
  revalidatePath("/");
  return { ok: true, at: Date.now() };
}

export type Invitacion = { member_id: string; full_name: string; email: string; enlace: string };

/**
 * Crea enlaces nuevos para quienes nunca entraron (o solo para una persona).
 * El enlace anterior sin usar de cada persona incluida deja de servir.
 */
export async function crearInvitaciones(memberId?: string): Promise<{ error?: string; filas?: Invitacion[] }> {
  const { supabase } = await requireCoord();
  const { data, error } = await supabase.rpc(
    "admin_crear_invitaciones",
    memberId ? { p_dias: 21, p_member: memberId } : { p_dias: 21 },
  );
  if (error) return { error: explica(error.message) };
  const origin = await siteOrigin();
  const filas = ((data ?? []) as { member_id: string; full_name: string; email: string; token: string }[]).map((r) => ({
    member_id: r.member_id,
    full_name: r.full_name,
    email: r.email,
    enlace: `${origin}/activar?t=${r.token}`,
  }));
  return { filas };
}

/** Borra una respuesta de invitado externo (duplicados o spam). */
export async function borrarInvitado(formData: FormData) {
  const { supabase } = await requireCoord();
  const { error } = await supabase.from("choco_invitados").delete().eq("id", Number(formData.get("id")));
  if (error) await failBack(explica(error.message));
  revalidatePath("/chocoemu/coordinacion");
}
