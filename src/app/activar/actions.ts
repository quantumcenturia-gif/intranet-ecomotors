"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type ActivarState = { error?: string; done?: boolean; email?: string } | undefined;

/** Crea la cuenta (o pone la contraseña elegida) con el enlace del correo y entra directo. */
export async function activar(_: ActivarState, formData: FormData): Promise<ActivarState> {
  const token = String(formData.get("t") ?? "");
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { error: "Usa al menos 8 caracteres." };
  if (password !== String(formData.get("confirm") ?? "")) return { error: "Las contraseñas no coinciden." };
  const supabase = await createClient();
  const { data: email, error } = await supabase.rpc("activar_cuenta", { p_token: token, p_password: password });
  if (error || typeof email !== "string") return { error: error?.message ?? "No se pudo activar la cuenta." };
  const { error: e2 } = await supabase.auth.signInWithPassword({ email, password });
  if (e2) return { error: "Tu contraseña quedó guardada, pero no pudimos entrar solos. Ve a «Iniciar sesión» y entra con tu correo y la contraseña nueva.", email };
  // Directo a ChocoEMU ya con la sesión iniciada (si se quedara aquí, la página
  // se volvería a cargar con el enlace ya usado y diría que no sirve).
  redirect("/chocoemu?bienvenida=1");
}
