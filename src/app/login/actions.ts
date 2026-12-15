"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/choco";

export type AuthState = { error?: string; message?: string; done?: boolean } | undefined;

/** IP de quien intenta entrar (Vercel la pone en x-real-ip / x-forwarded-for y no deja falsearla). */
async function clientIp() {
  const h = await headers();
  return (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "").trim();
}

const minutos = (seg: number) => Math.max(1, Math.ceil(seg / 60));

export async function login(_: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const ip = await clientIp();

  // Límite de intentos (SQL 17). Si aún no existe en la base de datos, se sigue como antes.
  const espera = await supabase.rpc("login_espera", { p_email: email, p_ip: ip });
  if (!espera.error && Number(espera.data) > 0) {
    return {
      error: `Demasiados intentos fallidos. Espera ${minutos(Number(espera.data))} min antes de volver a intentar, o usa «¿Olvidaste tu contraseña?».`,
    };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password: String(formData.get("password")) });
  if (error?.code === "user_banned" || /banned/i.test(error?.message ?? "")) {
    return { error: "Tu acceso a la intranet está desactivado. Si crees que es un error, habla con coordinación." };
  }
  if (error) {
    const r = await supabase.rpc("login_registrar_fallo", { p_email: email, p_ip: ip });
    // una pequeña pausa en cada fallo hace muy lento probar contraseñas en serie
    await new Promise((ok) => setTimeout(ok, 700));
    const quedan = r.error ? null : Number(r.data);
    if (quedan === 0) {
      return { error: "Email o contraseña incorrectos. Por seguridad, espera 15 min antes de volver a intentar, o usa «¿Olvidaste tu contraseña?»." };
    }
    if (quedan !== null && quedan <= 2) {
      return { error: `Email o contraseña incorrectos. Te ${quedan === 1 ? "queda 1 intento" : `quedan ${quedan} intentos`} antes de una pausa de 15 min.` };
    }
    return { error: "Email o contraseña incorrectos." };
  }
  await supabase.rpc("login_registrar_exito", { p_ip: ip });
  redirect(safeNext(formData.get("next")) ?? "/");
}

export async function signup(_: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: String(formData.get("email")),
    password: String(formData.get("password")),
    options: {
      data: { full_name: String(formData.get("full_name") ?? "") },
      emailRedirectTo: `${await siteOrigin()}/auth/callback`,
    },
  });
  if (error) return { error: error.message };
  if (!data.session) return { message: "Revisa tu correo para confirmar la cuenta." };
  redirect("/");
}

/** Dirección pública de la web (Vercel o local), para los enlaces de los correos. */
export async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function requestPasswordReset(_: AuthState, formData: FormData): Promise<AuthState> {
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Escribe tu correo." };
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteOrigin()}/auth/callback?next=/nueva-contrasena`,
  });
  if (error && !/rate|seconds/i.test(error.message)) return { error: error.message };
  if (error) return { error: "Has pedido demasiados correos. Espera un minuto e inténtalo de nuevo." };
  // Mismo mensaje exista o no la cuenta, para no revelar qué correos están registrados.
  return { message: "Si ese correo tiene cuenta, te hemos enviado un enlace para crear una contraseña nueva." };
}

export async function setNewPassword(_: AuthState, formData: FormData): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { error: "La contraseña debe tener al menos 8 caracteres." };
  if (password !== String(formData.get("confirm") ?? "")) return { error: "Las contraseñas no coinciden." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message.includes("different") ? "La nueva contraseña debe ser distinta de la anterior." : error.message };
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { error: flagError } = await supabase.from("profiles").update({ must_change_password: false }).eq("id", user.id);
    if (flagError) return { error: `Contraseña cambiada, pero no se pudo actualizar tu perfil: ${flagError.message}` };
  }
  // El cliente hace una navegación completa: así no reutiliza la página anterior guardada en caché.
  return { done: true };
}
